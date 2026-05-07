#!/usr/bin/env bash
# Inicia backend y frontend en paralelo para desarrollo
trap "kill 0" EXIT

cd backend
source .venv/bin/activate
python manage.py runserver &

cd ../frontend
npm run dev &

wait
