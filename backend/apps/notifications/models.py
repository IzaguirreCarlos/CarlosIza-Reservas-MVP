import uuid
from django.conf import settings
from django.db import models
from django.utils.translation import gettext_lazy as _


class Notification(models.Model):
    class Type(models.TextChoices):
        BOOKING_CONFIRMED = 'booking_confirmed', _('Reserva confirmada')
        BOOKING_CANCELLED = 'booking_cancelled', _('Reserva cancelada')
        BOOKING_REMINDER = 'booking_reminder', _('Recordatorio de reserva')
        SYSTEM = 'system', _('Sistema')

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='notifications', verbose_name=_('usuario'),
    )
    type = models.CharField(_('tipo'), max_length=30, choices=Type.choices)
    title = models.CharField(_('título'), max_length=200)
    message = models.TextField(_('mensaje'))
    is_read = models.BooleanField(_('leída'), default=False)
    booking = models.ForeignKey(
        'bookings.Booking', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='notifications',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _('notificación')
        verbose_name_plural = _('notificaciones')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read', '-created_at']),
        ]

    def __str__(self):
        return f'{self.user} — {self.title}'
