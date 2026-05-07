#!/usr/bin/env bash
set -e

echo "=== Gestor de Reservas — Setup ==="

# ── Backend ──────────────────────────────────────────────
echo ""
echo "1. Configurando backend..."
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "   Copia .env.example → .env. Edita las variables antes de continuar."
fi

python -m venv .venv
source .venv/bin/activate

pip install -q -r requirements.txt
echo "   Dependencias instaladas."

python manage.py migrate
echo "   Migraciones aplicadas."

python manage.py shell -c "
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(email='admin@reservas.com').exists():
    u = User.objects.create_superuser(
        email='admin@reservas.com',
        username='admin',
        password='Admin1234!',
        first_name='Admin',
        last_name='Sistema',
        role='admin'
    )
    print('   Superusuario creado: admin@reservas.com / Admin1234!')
else:
    print('   Superusuario ya existe.')
"

python manage.py shell -c "
from apps.resources.models import Resource, AvailabilitySchedule
from django.utils.text import slugify

resources_data = [
    {'name': 'Pista de Pádel 1', 'type': 'court', 'capacity': 4, 'price_per_hour': 12, 'location': 'Planta baja', 'amenities': ['Iluminación LED', 'Vestuarios', 'Taquillas']},
    {'name': 'Pista de Tenis', 'type': 'court', 'capacity': 4, 'price_per_hour': 15, 'location': 'Exterior', 'amenities': ['Iluminación', 'Vestuarios']},
    {'name': 'Sala de Reuniones A', 'type': 'room', 'capacity': 10, 'price_per_hour': 20, 'location': 'Planta 1', 'amenities': ['Proyector', 'WiFi', 'Aire acondicionado', 'Pizarra']},
    {'name': 'Sala de Conferencias', 'type': 'room', 'capacity': 50, 'price_per_hour': 80, 'location': 'Planta 2', 'amenities': ['Proyector 4K', 'Sistema de audio', 'WiFi', 'Catering disponible']},
    {'name': 'Espacio Coworking', 'type': 'space', 'capacity': 20, 'price_per_hour': 8, 'location': 'Planta baja', 'amenities': ['WiFi ultrarrápido', 'Café', 'Impresora']},
    {'name': 'Sala Polivalente', 'type': 'space', 'capacity': 30, 'price_per_hour': 35, 'location': 'Sótano', 'amenities': ['Equipamiento audiovisual', 'Aire acondicionado']},
]

for rd in resources_data:
    slug = slugify(rd['name'])
    r, created = Resource.objects.get_or_create(slug=slug, defaults={**rd, 'slug': slug})
    if created:
        for day in range(7):
            closed = day == 6
            AvailabilitySchedule.objects.create(
                resource=r, day_of_week=day,
                open_time='08:00', close_time='22:00', is_closed=closed
            )
        print(f'   Recurso creado: {r.name}')
print('   Recursos de demo listos.')
"

cd ..

# ── Frontend ──────────────────────────────────────────────
echo ""
echo "2. Configurando frontend..."
cd frontend
npm install --silent
echo "   Dependencias instaladas."
cd ..

echo ""
echo "=== Setup completado ==="
echo ""
echo "Para iniciar el proyecto:"
echo "  Backend:  cd backend && source .venv/bin/activate && python manage.py runserver"
echo "  Frontend: cd frontend && npm run dev"
echo ""
echo "URLs:"
echo "  Frontend:    http://localhost:5173"
echo "  Backend API: http://localhost:8000/api/v1/"
echo "  Django Admin:http://localhost:8000/admin/"
echo "  API Docs:    http://localhost:8000/api/docs/"
echo ""
echo "Credenciales de admin:"
echo "  Email:    admin@reservas.com"
echo "  Password: Admin1234!"
