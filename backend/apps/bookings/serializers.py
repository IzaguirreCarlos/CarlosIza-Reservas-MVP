from django.utils import timezone
from rest_framework import serializers
from .models import Booking
from apps.resources.serializers import ResourceListSerializer
from apps.users.serializers import UserProfileSerializer


class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = (
            'resource', 'start_time', 'end_time',
            'recurrence', 'recurrence_end_date', 'notes',
        )

    def validate(self, attrs):
        start = attrs['start_time']
        end = attrs['end_time']
        resource = attrs['resource']

        if start < timezone.now():
            raise serializers.ValidationError({'start_time': 'No puedes reservar en el pasado.'})
        if end <= start:
            raise serializers.ValidationError({'end_time': 'La hora de fin debe ser posterior al inicio.'})

        duration_hours = (end - start).total_seconds() / 3600
        if duration_hours < float(resource.min_booking_hours):
            raise serializers.ValidationError({
                'end_time': f'Duración mínima: {resource.min_booking_hours}h.'
            })
        if duration_hours > float(resource.max_booking_hours):
            raise serializers.ValidationError({
                'end_time': f'Duración máxima: {resource.max_booking_hours}h.'
            })

        if Booking.has_conflict(resource, start, end):
            raise serializers.ValidationError({
                'start_time': 'El recurso ya está reservado en ese horario.'
            })

        return attrs


class BookingListSerializer(serializers.ModelSerializer):
    resource = ResourceListSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    recurrence_display = serializers.CharField(source='get_recurrence_display', read_only=True)
    duration_hours = serializers.FloatField(read_only=True)

    class Meta:
        model = Booking
        fields = (
            'id', 'resource', 'start_time', 'end_time', 'status', 'status_display',
            'recurrence', 'recurrence_display', 'total_price', 'duration_hours', 'created_at',
        )


class BookingDetailSerializer(serializers.ModelSerializer):
    resource = ResourceListSerializer(read_only=True)
    user = UserProfileSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    recurrence_display = serializers.CharField(source='get_recurrence_display', read_only=True)
    duration_hours = serializers.FloatField(read_only=True)
    children_count = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = (
            'id', 'user', 'resource', 'start_time', 'end_time', 'status', 'status_display',
            'recurrence', 'recurrence_display', 'recurrence_end_date', 'total_price',
            'duration_hours', 'notes', 'cancellation_reason', 'confirmed_at', 'cancelled_at',
            'created_at', 'updated_at', 'children_count',
        )

    def get_children_count(self, obj):
        return obj.recurrence_children.count()


class BookingCancelSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True)
    cancel_all_recurrences = serializers.BooleanField(default=False)
