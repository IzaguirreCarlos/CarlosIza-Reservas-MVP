import uuid
from datetime import timedelta
from django.conf import settings
from django.db import models
from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', _('Pendiente')
        CONFIRMED = 'confirmed', _('Confirmada')
        CANCELLED = 'cancelled', _('Cancelada')
        COMPLETED = 'completed', _('Completada')
        NO_SHOW = 'no_show', _('No presentado')

    class Recurrence(models.TextChoices):
        NONE = 'none', _('Sin recurrencia')
        DAILY = 'daily', _('Diaria')
        WEEKLY = 'weekly', _('Semanal')
        BIWEEKLY = 'biweekly', _('Quincenal')
        CUSTOM = 'custom', _('Personalizada')

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='bookings', verbose_name=_('usuario'),
    )
    resource = models.ForeignKey(
        'resources.Resource', on_delete=models.CASCADE,
        related_name='bookings', verbose_name=_('recurso'),
    )
    start_time = models.DateTimeField(_('inicio'))
    end_time = models.DateTimeField(_('fin'))
    status = models.CharField(_('estado'), max_length=20, choices=Status.choices, default=Status.PENDING)
    recurrence = models.CharField(_('recurrencia'), max_length=20, choices=Recurrence.choices, default=Recurrence.NONE)
    recurrence_end_date = models.DateField(_('fin de recurrencia'), null=True, blank=True)
    recurrence_parent = models.ForeignKey(
        'self', on_delete=models.CASCADE, null=True, blank=True,
        related_name='recurrence_children', verbose_name=_('reserva padre'),
    )
    notes = models.TextField(_('notas'), blank=True)
    total_price = models.DecimalField(_('precio total'), max_digits=10, decimal_places=2, default=0)
    cancellation_reason = models.TextField(_('motivo de cancelación'), blank=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _('reserva')
        verbose_name_plural = _('reservas')
        ordering = ['-start_time']
        indexes = [
            models.Index(fields=['resource', 'start_time', 'end_time']),
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['status', 'start_time']),
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._original_status = self.status

    def __str__(self):
        return f'{self.user} — {self.resource.name} ({self.start_time:%d/%m/%Y %H:%M})'

    def clean(self):
        if self.start_time and self.end_time:
            if self.end_time <= self.start_time:
                raise ValidationError({'end_time': _('La hora de fin debe ser posterior a la de inicio.')})

            duration_hours = (self.end_time - self.start_time).total_seconds() / 3600
            if duration_hours < float(self.resource.min_booking_hours):
                raise ValidationError({
                    'end_time': _(f'La duración mínima es de {self.resource.min_booking_hours} horas.')
                })
            if duration_hours > float(self.resource.max_booking_hours):
                raise ValidationError({
                    'end_time': _(f'La duración máxima es de {self.resource.max_booking_hours} horas.')
                })

    def save(self, *args, **kwargs):
        if self.start_time and self.end_time and self.resource_id:
            duration_hours = (self.end_time - self.start_time).total_seconds() / 3600
            self.total_price = duration_hours * float(self.resource.price_per_hour)
        super().save(*args, **kwargs)

    @property
    def duration_hours(self):
        return (self.end_time - self.start_time).total_seconds() / 3600

    @classmethod
    def has_conflict(cls, resource, start_time, end_time, exclude_id=None):
        qs = cls.objects.filter(
            resource=resource,
            status__in=[cls.Status.PENDING, cls.Status.CONFIRMED],
            start_time__lt=end_time,
            end_time__gt=start_time,
        )
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        return qs.exists()
