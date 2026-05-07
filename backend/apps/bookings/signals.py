from django.db.models.signals import post_save
from django.dispatch import receiver


@receiver(post_save, sender='bookings.Booking')
def booking_post_save(sender, instance, created, **kwargs):
    from apps.notifications.tasks import send_booking_notification

    if created and instance.status == instance.Status.CONFIRMED:
        send_booking_notification.delay(str(instance.id), 'confirmed')
    elif (
        not created
        and instance.status == instance.Status.CANCELLED
        and getattr(instance, '_original_status', None) != instance.Status.CANCELLED
    ):
        send_booking_notification.delay(str(instance.id), 'cancelled')

    instance._original_status = instance.status
