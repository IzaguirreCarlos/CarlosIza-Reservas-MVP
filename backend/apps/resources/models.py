import uuid
from django.db import models
from django.core.validators import MinValueValidator
from django.utils.translation import gettext_lazy as _


class Resource(models.Model):
    class Type(models.TextChoices):
        COURT = 'court', _('Pista deportiva')
        ROOM = 'room', _('Sala')
        SPACE = 'space', _('Espacio compartido')
        GYM = 'gym', _('Gimnasio')
        POOL = 'pool', _('Piscina')

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(_('nombre'), max_length=200)
    slug = models.SlugField(unique=True, max_length=220)
    type = models.CharField(_('tipo'), max_length=20, choices=Type.choices)
    description = models.TextField(_('descripción'), blank=True)
    capacity = models.PositiveIntegerField(_('capacidad'), default=1, validators=[MinValueValidator(1)])
    price_per_hour = models.DecimalField(
        _('precio por hora'), max_digits=10, decimal_places=2,
        default=0, validators=[MinValueValidator(0)],
    )
    image = models.ImageField(_('imagen'), upload_to='resources/', null=True, blank=True)
    location = models.CharField(_('ubicación'), max_length=255, blank=True)
    amenities = models.JSONField(_('comodidades'), default=list, blank=True)
    rules = models.TextField(_('normas'), blank=True)
    min_booking_hours = models.DecimalField(
        _('horas mínimas de reserva'), max_digits=4, decimal_places=1, default=1,
    )
    max_booking_hours = models.DecimalField(
        _('horas máximas de reserva'), max_digits=4, decimal_places=1, default=4,
    )
    advance_booking_days = models.PositiveSmallIntegerField(
        _('días de antelación máxima'), default=30,
    )
    is_active = models.BooleanField(_('activo'), default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _('recurso')
        verbose_name_plural = _('recursos')
        ordering = ['name']
        indexes = [
            models.Index(fields=['type', 'is_active']),
            models.Index(fields=['slug']),
        ]

    def __str__(self):
        return f'{self.name} ({self.get_type_display()})'


class AvailabilitySchedule(models.Model):
    DAYS = [
        (0, _('Lunes')), (1, _('Martes')), (2, _('Miércoles')),
        (3, _('Jueves')), (4, _('Viernes')), (5, _('Sábado')), (6, _('Domingo')),
    ]

    resource = models.ForeignKey(
        Resource, on_delete=models.CASCADE, related_name='availability_schedules',
    )
    day_of_week = models.PositiveSmallIntegerField(_('día de la semana'), choices=DAYS)
    open_time = models.TimeField(_('hora de apertura'))
    close_time = models.TimeField(_('hora de cierre'))
    is_closed = models.BooleanField(_('cerrado'), default=False)

    class Meta:
        verbose_name = _('horario de disponibilidad')
        verbose_name_plural = _('horarios de disponibilidad')
        unique_together = ('resource', 'day_of_week')
        ordering = ['day_of_week']

    def __str__(self):
        return f'{self.resource.name} — {self.get_day_of_week_display()}'


class BlockedDate(models.Model):
    resource = models.ForeignKey(
        Resource, on_delete=models.CASCADE, related_name='blocked_dates',
    )
    date = models.DateField(_('fecha bloqueada'))
    reason = models.CharField(_('motivo'), max_length=255, blank=True)

    class Meta:
        verbose_name = _('fecha bloqueada')
        verbose_name_plural = _('fechas bloqueadas')
        unique_together = ('resource', 'date')

    def __str__(self):
        return f'{self.resource.name} bloqueado el {self.date}'
