from django.contrib import admin
from .models import Resource, AvailabilitySchedule, BlockedDate


class AvailabilityScheduleInline(admin.TabularInline):
    model = AvailabilitySchedule
    extra = 0


class BlockedDateInline(admin.TabularInline):
    model = BlockedDate
    extra = 0


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ('name', 'type', 'capacity', 'price_per_hour', 'is_active')
    list_filter = ('type', 'is_active')
    search_fields = ('name', 'description', 'location')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [AvailabilityScheduleInline, BlockedDateInline]
