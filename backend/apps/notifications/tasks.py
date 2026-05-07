import logging
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string

logger = logging.getLogger('apps.notifications')


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_booking_notification(self, booking_id, event_type):
    try:
        from apps.bookings.models import Booking
        from .models import Notification

        booking = Booking.objects.select_related('user', 'resource').get(id=booking_id)
        user = booking.user

        templates = {
            'confirmed': {
                'title': f'Reserva confirmada — {booking.resource.name}',
                'message': (
                    f'Tu reserva para {booking.resource.name} el '
                    f'{booking.start_time:%d/%m/%Y} de {booking.start_time:%H:%M} a '
                    f'{booking.end_time:%H:%M} ha sido confirmada. Total: {booking.total_price}€.'
                ),
                'type': Notification.Type.BOOKING_CONFIRMED,
            },
            'cancelled': {
                'title': f'Reserva cancelada — {booking.resource.name}',
                'message': (
                    f'Tu reserva para {booking.resource.name} el '
                    f'{booking.start_time:%d/%m/%Y} ha sido cancelada.'
                ),
                'type': Notification.Type.BOOKING_CANCELLED,
            },
        }

        tpl = templates.get(event_type, templates['confirmed'])

        Notification.objects.create(
            user=user,
            type=tpl['type'],
            title=tpl['title'],
            message=tpl['message'],
            booking=booking,
        )

        if user.email:
            send_mail(
                subject=tpl['title'],
                message=tpl['message'],
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=True,
            )

    except Exception as exc:
        logger.exception('Error enviando notificación para reserva %s', booking_id)
        raise self.retry(exc=exc)


@shared_task
def send_booking_reminders():
    """Enviar recordatorios 24h antes de cada reserva."""
    from datetime import timedelta
    from django.utils import timezone
    from apps.bookings.models import Booking
    from .models import Notification

    tomorrow_start = timezone.now() + timedelta(hours=23)
    tomorrow_end = timezone.now() + timedelta(hours=25)

    upcoming = Booking.objects.select_related('user', 'resource').filter(
        start_time__gte=tomorrow_start,
        start_time__lte=tomorrow_end,
        status=Booking.Status.CONFIRMED,
    )

    for booking in upcoming:
        already_sent = Notification.objects.filter(
            user=booking.user,
            booking=booking,
            type=Notification.Type.BOOKING_REMINDER,
        ).exists()
        if already_sent:
            continue

        Notification.objects.create(
            user=booking.user,
            type=Notification.Type.BOOKING_REMINDER,
            title=f'Recordatorio — {booking.resource.name} mañana',
            message=(
                f'Recuerda que mañana tienes reservado {booking.resource.name} '
                f'de {booking.start_time:%H:%M} a {booking.end_time:%H:%M}.'
            ),
            booking=booking,
        )
