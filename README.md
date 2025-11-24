# Historial de Usuario (monorepo)

Este proyecto tiene dos apps: una API en Node y un frontend en React. Además trae pruebas end‑to‑end con Cypress. La idea es que puedas levantar todo rápido y probar el flujo completo.

## Requisitos
- Node.js 20+
- Docker Desktop (para levantar contenedores)

## Estructura
- `apps/backend` API Express
- `apps/frontend` React + Vite
- `cypress/` pruebas e2e

## Instalación
```
npm install
```

## Cómo correr en local
- Backend: `npm run dev` → `http://localhost:3000`
- Frontend: `npm run dev:frontend` → `http://localhost:5173`

El backend funciona con base de datos en memoria si no tienes Postgres configurado. Para las pruebas e2e locales no necesitas DB externa.

## Pruebas e2e en local
```
npm run test:e2e
```
Este comando arranca el backend y corre Cypress. Las pruebas cubren:
- Crear una entrada, consultarla y borrarla
- Errores y validaciones (ids y cuerpo inválido)
- Respuestas rápidas (< 500ms)

## Levantar con contenedores
Si tienes Docker Desktop activo:
```
npm run compose:up
```
Esto construye y levanta:
- `db` (Postgres)
- `backend` (espera la DB y expone `/health`)
- `frontend`

Para correr sólo las e2e dentro de contenedores:
```
npm run compose:test
```
Cypress esperará a que el backend esté sano antes de ejecutar las pruebas.

## Endpoints
- `GET /api/users/:id/history`
- `POST /api/users/:id/history`
- `DELETE /api/users/:id/history/:entryId`
- `DELETE /api/test/reset`

## Notas
- El frontend usa la variable `VITE_API_URL` en Docker y `http://localhost:3000` en local.
- En Docker el backend usa `DATABASE_URL` y guarda datos en Postgres; en local, si no está definida, usa memoria.
