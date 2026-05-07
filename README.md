# Gestor de Reservas

Sistema web de gestión de reservas de recursos (pistas deportivas, salas, espacios) con calendario interactivo, notificaciones y panel de administración.

## Stack

**Backend:** Django 5 · Django REST Framework · PostgreSQL · Celery + Redis · JWT + Google OAuth  
**Frontend:** React 18 · Vite · Tailwind CSS · FullCalendar · Zustand · React Hook Form

## Funcionalidades

- Registro e inicio de sesión con JWT y Google OAuth
- Exploración y filtrado de recursos con disponibilidad en tiempo real
- Reservas con validación de solapamientos (select_for_update)
- Recurrencia de reservas: diaria, semanal o quincenal
- Panel de administración: CRUD de recursos, horarios por día y fechas bloqueadas
- Notificaciones automáticas vía Django signals + Celery
- Calendario interactivo semanal/mensual con slots ocupados resaltados
- Perfil de usuario con subida de foto

## Requisitos

- Python 3.11+
- Node 18+
- PostgreSQL 14+
- Redis 7+

## Instalación

```bash
git clone https://github.com/IzaguirreCarlos/CarlosIza-Reservas-MVP.git
cd reservations-manager

# Configurar y arrancar todo con el script de setup
chmod +x setup.sh && ./setup.sh
```

El script crea el entorno virtual, instala dependencias, aplica migraciones, crea el usuario administrador y añade recursos de demo.

### Variables de entorno

```bash
cp backend/.env.example backend/.env
# Editar backend/.env con tus credenciales reales
```

## Arrancar en desarrollo

```bash
chmod +x start-dev.sh && ./start-dev.sh
```

O manualmente:

```bash
# Terminal 1 — Backend
cd backend && source .venv/bin/activate
python manage.py runserver

# Terminal 2 — Worker Celery
cd backend && source .venv/bin/activate
celery -A config worker --loglevel=info

# Terminal 3 — Frontend
cd frontend && npm run dev
```

## Con Docker

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

## URLs

| Servicio | URL |
|---|---|
| Frontend | http://localhost:5173 |
| API | http://localhost:8000/api/v1/ |
| Docs (Swagger) | http://localhost:8000/api/docs/ |
| Django Admin | http://localhost:8000/admin/ |

## Credenciales por defecto (setup.sh)

```
Email:    admin@reservas.com
Password: Admin1234!
```

## Estructura del proyecto

```
reservations-manager/
├── backend/
│   ├── apps/
│   │   ├── users/          # Auth, perfil, permisos
│   │   ├── resources/      # Recursos, horarios, fechas bloqueadas
│   │   ├── bookings/       # Reservas y recurrencias
│   │   └── notifications/  # Notificaciones + tareas Celery
│   └── config/             # Settings, URLs, Celery
├── frontend/
│   └── src/
│       ├── components/     # UI reutilizable
│       ├── pages/          # Vistas principales
│       ├── services/       # Cliente API Axios
│       └── store/          # Estado global con Zustand
├── docker-compose.yml
└── setup.sh
```

## Licencia

MIT
