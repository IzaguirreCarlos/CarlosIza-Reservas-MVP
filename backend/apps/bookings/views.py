import logging
from datetime import timedelta
from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Booking
from .serializers import BookingCreateSerializer, BookingListSerializer, BookingDetailSerializer, BookingCancelSerializer
from apps.users.permissions import IsOwnerOrAdmin, IsAdminRole

logger = logging.getLogger('apps.bookings')


class BookingViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['status', 'resource', 'recurrence']
    search_fields = ['resource__name', 'notes']
    ordering_fields = ['start_time', 'created_at', 'total_price']
    ordering = ['-start_time']

    def get_queryset(self):
        qs = Booking.objects.select_related('resource', 'user').prefetch_related('recurrence_children')
        if self.request.user.is_admin:
            return qs
        return qs.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.action == 'create':
            return BookingCreateSerializer
        if self.action in ('retrieve', 'partial_update'):
            return BookingDetailSerializer
        return BookingListSerializer

    def get_permissions(self):
        if self.action in ('retrieve', 'cancel'):
            return [permissions.IsAuthenticated(), IsOwnerOrAdmin()]
        if self.action == 'destroy':
            return [IsAdminRole()]
        return [permissions.IsAuthenticated()]

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = BookingCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        validated = serializer.validated_data
        resource = validated['resource']
        start = validated['start_time']
        end = validated['end_time']
        recurrence = validated.get('recurrence', Booking.Recurrence.NONE)
        recurrence_end = validated.get('recurrence_end_date')

        # Lock the resource rows to prevent concurrent booking conflicts
        Booking.objects.select_for_update().filter(
            resource=resource,
            status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
            start_time__lt=end,
            end_time__gt=start,
        )

        if Booking.has_conflict(resource, start, end):
            return Response(
                {'success': False, 'errors': {'detail': 'El recurso ya está reservado en ese horario.'}},
                status=status.HTTP_409_CONFLICT,
            )

        parent = Booking.objects.create(
            user=request.user,
            resource=resource,
            start_time=start,
            end_time=end,
            status=Booking.Status.CONFIRMED,
            recurrence=recurrence,
            recurrence_end_date=recurrence_end,
            notes=validated.get('notes', ''),
            confirmed_at=timezone.now(),
        )

        if recurrence != Booking.Recurrence.NONE and recurrence_end:
            self._create_recurrences(parent, recurrence, recurrence_end)

        logger.info('Reserva %s creada por %s', parent.id, request.user.email)

        return Response(
            BookingDetailSerializer(parent, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )

    def _create_recurrences(self, parent, recurrence, end_date):
        delta_map = {
            Booking.Recurrence.DAILY: timedelta(days=1),
            Booking.Recurrence.WEEKLY: timedelta(weeks=1),
            Booking.Recurrence.BIWEEKLY: timedelta(weeks=2),
        }
        delta = delta_map.get(recurrence)
        if not delta:
            return

        duration = parent.end_time - parent.start_time
        current_start = parent.start_time + delta
        children = []

        while current_start.date() <= end_date:
            current_end = current_start + duration
            if not Booking.has_conflict(parent.resource, current_start, current_end):
                children.append(Booking(
                    user=parent.user,
                    resource=parent.resource,
                    start_time=current_start,
                    end_time=current_end,
                    status=Booking.Status.CONFIRMED,
                    recurrence=recurrence,
                    recurrence_end_date=end_date,
                    recurrence_parent=parent,
                    confirmed_at=timezone.now(),
                ))
            current_start += delta

        Booking.objects.bulk_create(children)

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def cancel(self, request, pk=None):
        booking = self.get_object()
        serializer = BookingCancelSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        if booking.status in (Booking.Status.CANCELLED, Booking.Status.COMPLETED):
            return Response(
                {'success': False, 'errors': {'detail': 'Esta reserva no se puede cancelar.'}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        reason = serializer.validated_data.get('reason', '')
        cancel_all = serializer.validated_data.get('cancel_all_recurrences', False)

        booking.status = Booking.Status.CANCELLED
        booking.cancellation_reason = reason
        booking.cancelled_at = timezone.now()
        booking.save(update_fields=['status', 'cancellation_reason', 'cancelled_at'])

        if cancel_all and booking.recurrence != Booking.Recurrence.NONE:
            future = booking.recurrence_children.filter(
                start_time__gt=timezone.now(),
                status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
            )
            future.update(
                status=Booking.Status.CANCELLED,
                cancellation_reason=reason,
                cancelled_at=timezone.now(),
            )

        logger.info('Reserva %s cancelada por %s', booking.id, request.user.email)

        return Response({'success': True, 'message': 'Reserva cancelada correctamente.'})

    @action(detail=False, methods=['get'], url_path='calendar')
    def calendar(self, request):
        start_str = request.query_params.get('start')
        end_str = request.query_params.get('end')
        resource_id = request.query_params.get('resource')

        from datetime import date
        try:
            start = date.fromisoformat(start_str) if start_str else date.today()
            end = date.fromisoformat(end_str) if end_str else start + timedelta(days=30)
        except ValueError:
            return Response({'error': 'Formato de fecha inválido.'}, status=400)

        qs = self.get_queryset().filter(
            start_time__date__gte=start,
            start_time__date__lte=end,
            status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
        )
        if resource_id:
            qs = qs.filter(resource_id=resource_id)

        return Response(BookingListSerializer(qs, many=True, context={'request': request}).data)

    @action(detail=False, methods=['get'], url_path='stats', permission_classes=[IsAdminRole])
    def stats(self, request):
        from django.db.models import Count, Sum
        from django.db.models.functions import TruncMonth

        total = Booking.objects.count()
        by_status = dict(Booking.objects.values_list('status').annotate(c=Count('id')))
        revenue = Booking.objects.filter(
            status=Booking.Status.CONFIRMED
        ).aggregate(total=Sum('total_price'))['total'] or 0

        monthly = list(
            Booking.objects.filter(status=Booking.Status.CONFIRMED)
            .annotate(month=TruncMonth('start_time'))
            .values('month')
            .annotate(count=Count('id'), revenue=Sum('total_price'))
            .order_by('month')
        )

        return Response({
            'total_bookings': total,
            'by_status': by_status,
            'total_revenue': revenue,
            'monthly': monthly,
        })
