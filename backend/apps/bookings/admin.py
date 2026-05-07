from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'resource', 'start_time', 'end_time', 'status', 'total_price')
    list_filter = ('status', 'recurrence', 'resource__type')
    search_fields = ('user__email', 'resource__name', 'notes')
    readonly_fields = ('id', 'total_price', 'confirmed_at', 'cancelled_at', 'created_at', 'updated_at')
    date_hierarchy = 'start_time'
    ordering = ('-start_time',)

    fieldsets = (
        ('Datos de la reserva', {'fields': ('id', 'user', 'resource', 'start_time', 'end_time', 'total_price')}),
        ('Estado', {'fields': ('status', 'cancellation_reason', 'confirmed_at', 'cancelled_at')}),
        ('Recurrencia', {'fields': ('recurrence', 'recurrence_end_date', 'recurrence_parent')}),
        ('Extras', {'fields': ('notes', 'created_at', 'updated_at')}),
    )
