import logging
import re
import requests as http_requests
from django.contrib.auth import get_user_model
from django.conf import settings
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    CustomTokenObtainPairSerializer, UserRegistrationSerializer,
    UserProfileSerializer, UserAdminSerializer, ChangePasswordSerializer,
)
from .permissions import IsAdminRole

User = get_user_model()
logger = logging.getLogger('apps.users')


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    throttle_classes = [AnonRateThrottle]

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            user = User.objects.get(email=request.data.get('email'))
            response.data['user'] = UserProfileSerializer(user, context={'request': request}).data
        return response


class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AnonRateThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'success': True,
            'message': 'Cuenta creada correctamente.',
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
            'user': UserProfileSerializer(user, context={'request': request}).data,
        }, status=status.HTTP_201_CREATED)


class LogoutView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            token = RefreshToken(request.data.get('refresh'))
            token.blacklist()
        except Exception:
            pass
        return Response({'success': True, 'message': 'Sesión cerrada.'}, status=status.HTTP_200_OK)


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(generics.UpdateAPIView):
    serializer_class = ChangePasswordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'success': False, 'errors': {'old_password': 'Contraseña actual incorrecta.'}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.set_password(serializer.validated_data['new_password'])
        user.save(update_fields=['password'])
        logger.info('Usuario %s cambió su contraseña', user.email)
        return Response({'success': True, 'message': 'Contraseña actualizada correctamente.'})


class UserListView(generics.ListAPIView):
    serializer_class = UserAdminSerializer
    permission_classes = [IsAdminRole]
    queryset = User.objects.all().order_by('-date_joined')
    search_fields = ['email', 'first_name', 'last_name']
    filterset_fields = ['role', 'is_active']


class UserDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = UserAdminSerializer
    permission_classes = [IsAdminRole]
    queryset = User.objects.all()


class GoogleLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        access_token = request.data.get('token')
        if not access_token:
            return Response({'errors': {'token': 'Token requerido.'}}, status=status.HTTP_400_BAD_REQUEST)

        try:
            resp = http_requests.get(
                'https://www.googleapis.com/oauth2/v3/userinfo',
                headers={'Authorization': f'Bearer {access_token}'},
                timeout=5,
            )
            resp.raise_for_status()
            userinfo = resp.json()
        except Exception as e:
            logger.warning('Error verificando token de Google: %s', e)
            return Response({'errors': {'token': 'Token de Google inválido.'}}, status=status.HTTP_400_BAD_REQUEST)

        email = userinfo.get('email')
        if not email:
            return Response({'errors': {'token': 'No se pudo obtener el email de Google.'}}, status=status.HTTP_400_BAD_REQUEST)

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'first_name': userinfo.get('given_name', ''),
                'last_name': userinfo.get('family_name', ''),
                'username': _unique_username(email),
                'is_verified': userinfo.get('email_verified', False),
            },
        )

        if created:
            user.set_unusable_password()
            user.save(update_fields=['password'])
            logger.info('Nuevo usuario creado via Google: %s', email)

        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserProfileSerializer(user, context={'request': request}).data,
        }, status=status.HTTP_200_OK)


def _unique_username(email):
    base = re.sub(r'[^\w]', '', email.split('@')[0])[:28] or 'user'
    username = base
    counter = 1
    while User.objects.filter(username=username).exists():
        username = f'{base}{counter}'
        counter += 1
    return username
