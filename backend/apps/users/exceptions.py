import logging
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger('apps.users')


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        error_data = {
            'success': False,
            'errors': response.data,
            'status_code': response.status_code,
        }
        if response.status_code == 500:
            logger.exception('Internal error', exc_info=exc)
            error_data['errors'] = {'detail': 'Error interno del servidor.'}
        return Response(error_data, status=response.status_code)

    logger.exception('Unhandled exception', exc_info=exc)
    return Response(
        {'success': False, 'errors': {'detail': 'Error interno del servidor.'}, 'status_code': 500},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
