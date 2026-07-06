# RUTA — Frontend (Uber Clone) — CS2031

Frontend en **React + TypeScript + Tailwind CSS v4** para el backend `uber-clone-backend` (Spring Boot 3.5, puerto `8080`).

## Stack

- **Vite** + React 19 + TypeScript
- **React Router v7** (rutas protegidas por sesión y por rol)
- **Axios** (interceptor de JWT + manejo de `401`)
- **Tailwind CSS v4** (tokens de diseño vía `@theme`, sin config JS)
- Sin librerías de UI externas — componentes propios (`StatusBadge`, `RouteSlip`, `RatingStars`, etc.)

## Cómo correrlo

1. Levanta el backend primero (puerto `8080`):
   ```bash
   cd cs2031-2026-1-week14-e2e-2
   ./mvnw spring-boot:run
   ```
2. En otra terminal, instala y corre el frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Abre `http://localhost:5173`.

La URL del backend se configura en `.env` (`VITE_API_URL`, por defecto `http://localhost:8080`).

## Usuarios de prueba (sembrados por el backend)

| Email | Password | Rol |
|---|---|---|
| carlos@uber.com | pass123 | DRIVER (disponible) |
| lucia@uber.com | pass123 | DRIVER (ocupada) |
| pedro@uber.com | pass123 | DRIVER (disponible) |
| ana@uber.com | pass123 | PASSENGER |
| mario@uber.com | pass123 | PASSENGER |
| sofia@uber.com | pass123 | PASSENGER |

La pantalla de login tiene botones de acceso rápido para estas cuentas.

## Estructura

```
src/
├── api/          # cliente axios + funciones por recurso (auth, users, trips)
├── components/   # UI reutilizable (Navbar, StatusBadge, RouteSlip, ProtectedRoute...)
├── context/      # AuthContext (token, usuario actual, login/register/logout)
├── hooks/        # usePolling (tracking cada 4-5s)
├── pages/        # una página por pantalla del rubro
├── types/        # tipos calcados de los DTOs del backend
└── utils/        # formateo de fechas y nombres
```

## Mapeo con la rúbrica (20 pts)

| # | Pantalla | Archivo | Endpoints consumidos |
|---|---|---|---|
| 1 | Login / Registro | `pages/LoginPage.tsx`, `pages/RegisterPage.tsx` | `POST /auth/login`, `POST /auth/register`, `GET /users/me` |
| 2 | Dashboard pasajero | `pages/PassengerDashboard.tsx` | `GET /users/me`, `GET /trips` |
| 3 | Solicitar viaje | `pages/RequestTripPage.tsx` | `GET /drivers/available`, `POST /trips` |
| 4 | Detalle de viaje (pasajero) + calificación + polling | `pages/TripDetailPage.tsx` | `GET /trips/{id}`, `POST /trips/{id}/rate` |
| 5 | Dashboard conductor | `pages/DriverDashboard.tsx` | `GET /users/me`, `GET /trips/pending`, `GET /trips/my`, `PATCH /trips/{id}/accept` |
| 6 | Detalle de viaje (conductor) + completar | `pages/TripDetailPage.tsx` (misma página, se adapta al rol) | `GET /trips/{id}`, `PATCH /trips/{id}/complete` |
| 7 | Historial con filtro por estado | `pages/HistoryPage.tsx` | `GET /trips`, `GET /trips/my` |

Los 12 endpoints del backend se consumen desde el frontend.

## Notas de implementación

- El JWT se guarda en `localStorage` (`ruta_token`) y se adjunta automáticamente en cada request vía interceptor de Axios. Si el backend responde `401`, se limpia la sesión y se redirige a `/login`.
- El rol se determina con `GET /users/me` al cargar la sesión; las rutas `/passenger/*` y `/driver` están protegidas por rol (`ProtectedRoute`).
- `TripDetailPage` es una sola pantalla compartida entre pasajero y conductor: cambia lo que muestra (formulario de calificación vs. botón "Completar viaje") según `user.role`, tal como permite el mismo endpoint `GET /trips/{id}`.
- Mientras el viaje está `PENDING` o `IN_PROGRESS`, `TripDetailPage` hace polling cada 4s (`usePolling`); el dashboard del conductor hace polling cada 5s de los viajes pendientes mientras no tenga un viaje activo.
- Campos nulos (`driver`, `acceptedAt`, `completedAt`, `passengerRating`) se manejan con chequeos explícitos en vez de asumir su presencia.
