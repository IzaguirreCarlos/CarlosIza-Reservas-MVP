from rest_framework import serializers
from .models import Resource, AvailabilitySchedule, BlockedDate


class AvailabilityScheduleSerializer(serializers.ModelSerializer):
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = AvailabilitySchedule
        fields = ('id', 'day_of_week', 'day_name', 'open_time', 'close_time', 'is_closed')


class BlockedDateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlockedDate
        fields = ('id', 'date', 'reason')


class ResourceListSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = (
            'id', 'name', 'slug', 'type', 'type_display', 'capacity',
            'price_per_hour', 'image_url', 'location', 'is_active',
        )

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None


class ResourceDetailSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    image_url = serializers.SerializerMethodField()
    availability_schedules = AvailabilityScheduleSerializer(many=True, read_only=True)
    blocked_dates = BlockedDateSerializer(many=True, read_only=True)

    class Meta:
        model = Resource
        fields = (
            'id', 'name', 'slug', 'type', 'type_display', 'description',
            'capacity', 'price_per_hour', 'image', 'image_url', 'location',
            'amenities', 'rules', 'min_booking_hours', 'max_booking_hours',
            'advance_booking_days', 'is_active', 'availability_schedules',
            'blocked_dates', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'slug', 'created_at', 'updated_at')

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None
