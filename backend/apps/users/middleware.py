import logging
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger('apps.users')


class ActivityLogMiddleware(MiddlewareMixin):
    SKIP_PATHS = ['/api/docs/', '/api/schema/', '/static/', '/media/']

    def process_response(self, request, response):
        if any(request.path.startswith(p) for p in self.SKIP_PATHS):
            return response
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return response

        try:
            from .models import ActivityLog
            user = request.user if request.user.is_authenticated else None
            ip = self._get_client_ip(request)
            ActivityLog.objects.create(
                user=user,
                action=f'{request.method} {request.path}',
                path=request.path,
                method=request.method,
                ip_address=ip,
                user_agent=request.META.get('HTTP_USER_AGENT', '')[:500],
                status_code=response.status_code,
            )
        except Exception:
            logger.exception('Error al registrar actividad')
        return response

    def _get_client_ip(self, request):
        x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded:
            return x_forwarded.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')
