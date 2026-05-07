from datetime import date, timedelta, datetime, time
from django.utils.text import slugify
from django.db.models import Q
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Resource, AvailabilitySchedule, BlockedDate
from .serializers import ResourceListSerializer, ResourceDetailSerializer, AvailabilityScheduleSerializer, BlockedDateSerializer
from apps.users.permissions import IsAdminOrReadOnly
from apps.bookings.models import Booking


class ResourceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['type', 'is_active']
    search_fields = ['name', 'description', 'location']
    ordering_fields = ['name', 'price_per_hour', 'capacity']
    ordering = ['name']

    def get_queryset(self):
        qs = Resource.objects.prefetch_related('availability_schedules', 'blocked_dates')
        if not (self.request.user.is_authenticated and self.request.user.is_admin):
            qs = qs.filter(is_active=True)
        return qs

    def get_serializer_class(self):
        if self.action == 'list':
            return ResourceListSerializer
        return ResourceDetailSerializer

    def perform_create(self, serializer):
        name = serializer.validated_data['name']
        slug = slugify(name)
        base = slug
        i = 1
        while Resource.objects.filter(slug=slug).exists():
            slug = f'{base}-{i}'
            i += 1
        serializer.save(slug=slug)

    @action(detail=True, methods=['get'], url_path='availability')
    def availability(self, request, pk=None):
        resource = self.get_object()
        start_str = request.query_params.get('start')
        end_str = request.query_params.get('end')

        try:
            start_date = date.fromisoformat(start_str) if start_str else date.today()
            end_date = date.fromisoformat(end_str) if end_str else start_date + timedelta(days=30)
        except ValueError:
            return Response({'error': 'Formato de fecha inválido. Usa YYYY-MM-DD.'}, status=400)

        schedules = {s.day_of_week: s for s in resource.availability_schedules.all()}
        blocked = set(resource.blocked_dates.filter(date__range=(start_date, end_date)).values_list('date', flat=True))

        existing_bookings = Booking.objects.filter(
            resource=resource,
            status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
            start_time__date__gte=start_date,
            start_time__date__lte=end_date,
        ).values('start_time', 'end_time')

        slots_by_day = {}
        current = start_date
        while current <= end_date:
            day_key = current.isoformat()
            if current in blocked:
                slots_by_day[day_key] = {'available': False, 'reason': 'blocked', 'slots': []}
                current += timedelta(days=1)
                continue

            schedule = schedules.get(current.weekday())
            if not schedule or schedule.is_closed:
                slots_by_day[day_key] = {'available': False, 'reason': 'closed', 'slots': []}
                current += timedelta(days=1)
                continue

            day_bookings = [
                b for b in existing_bookings
                if b['start_time'].date() == current
            ]

            slots = self._generate_slots(current, schedule, day_bookings)
            slots_by_day[day_key] = {'available': bool(slots), 'slots': slots}
            current += timedelta(days=1)

        return Response(slots_by_day)

    def _generate_slots(self, day, schedule, existing_bookings):
        slots = []
        slot_duration = timedelta(minutes=30)
        current_time = datetime.combine(day, schedule.open_time)
        end_time = datetime.combine(day, schedule.close_time)

        while current_time + slot_duration <= end_time:
            slot_end = current_time + slot_duration
            is_available = not any(
                b['start_time'] < slot_end and b['end_time'] > current_time
                for b in existing_bookings
            )
            slots.append({
                'start': current_time.isoformat(),
                'end': slot_end.isoformat(),
                'available': is_available,
            })
            current_time = slot_end
        return slots

    @action(detail=True, methods=['post'], url_path='schedules', permission_classes=[permissions.IsAuthenticated])
    def set_schedules(self, request, pk=None):
        if not request.user.is_admin:
            return Response(status=403)
        resource = self.get_object()
        serializer = AvailabilityScheduleSerializer(data=request.data, many=True)
        serializer.is_valid(raise_exception=True)
        resource.availability_schedules.all().delete()
        for item in serializer.validated_data:
            AvailabilitySchedule.objects.create(resource=resource, **item)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post', 'delete'], url_path='blocked-dates')
    def blocked_dates(self, request, pk=None):
        if not request.user.is_admin:
            return Response(status=403)
        resource = self.get_object()
        if request.method == 'POST':
            serializer = BlockedDateSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            obj, _ = BlockedDate.objects.get_or_create(resource=resource, date=serializer.validated_data['date'])
            obj.reason = serializer.validated_data.get('reason', '')
            obj.save()
            return Response(BlockedDateSerializer(obj).data, status=status.HTTP_201_CREATED)
        date_str = request.data.get('date')
        resource.blocked_dates.filter(date=date_str).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
