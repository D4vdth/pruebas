# Historial de Usuario (monorepo)

Este proyecto tiene dos apps: una API en Node y un frontend en React. Además trae pruebas end‑to‑end con Cypress

## Estructura
- `apps/backend` API Express
- `apps/frontend` React + Vite
- `cypress/` pruebas e2e

## Instalación
```
npm install
```
- Backend: `npm run dev` → `http://localhost:3000`
- Frontend: `npm run dev:frontend` → `http://localhost:5173`

## Pruebas e2e en local
```
npm run test:e2e
```
Este comando arranca el backend y corre Cypress. Las pruebas cubren:
- Crear una entrada, consultarla y borrarla
- Errores y validaciones (ids y cuerpo inválido)
- Respuestas rápidas 

```
npm run compose:up

Para correr sólo las e2e dentro de contenedores:
```
npm run compose:test
```
Cypress esperará a que el backend esté sano antes de ejecutar las pruebas.

- El frontend usa la variable `VITE_API_URL` en Docker y `http://localhost:3000` en local.
- En Docker el backend usa `DATABASE_URL` y guarda datos en Postgres; en local, si no está definida, usa memoria.
