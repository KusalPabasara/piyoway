# Implementation Status and Integration Matrix (Current Branch)

Last updated: 2026-02-15
Scope: Galle MVP codebase in this repository.

## 1. Backend Implementation Status

### 1.1 Implemented API modules
- `HealthModule`
  - `GET /api/v1/health`
- `AuthModule`
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`
  - `POST /api/v1/auth/refresh`
- `ContentModule`
  - `GET /api/v1/regions`
  - `GET /api/v1/regions/:slug/pois`
  - `GET /api/v1/pois/:id`
  - `GET /api/v1/regions/:slug/tips`
  - `GET /api/v1/regions/:slug/foods`
  - `GET /api/v1/regions/:slug/events`
- `ListingsModule`
  - `GET /api/v1/regions/:slug/listings`
  - `GET /api/v1/listings/:id`
- `ReviewsModule`
  - `POST /api/v1/reviews` (auth)
  - `GET /api/v1/reviews`
  - `POST /api/v1/reviews/:id/report` (auth)
  - `GET /api/v1/admin/review-reports` (ADMIN/MODERATOR)
  - `PATCH /api/v1/admin/reviews/:id/status` (ADMIN/MODERATOR)
- `AdminModule`
  - `GET /api/v1/admin/ping` (skeleton)

### 1.2 Partially implemented backend modules
- `ItineraryModule`
  - Service and scoring engine exist.
  - No public HTTP controller endpoints exposed yet.

### 1.3 Platform-level backend features implemented
- Global prefix: `/api/v1`
- DTO validation and error wrapper/interceptor
- Swagger setup
- Prisma schema + migrations + seed data for Galle
- Basic rate limiting (`@nestjs/throttler`)

## 2. Frontend Implementation Status

### 2.1 Implemented pages
- `/`
- `/login`
- `/register`
- `/pois`
- `/pois/[id]`
- `/listings`
- `/listings/[id]`
- `/itinerary` (skeleton only)
- `/admin` (protected shell)

### 2.2 Shared frontend standards and theme files
- Theme source of truth:
  - `apps/web/src/styles/daisyui-themes.css`
- Frontend standards docs:
  - `docs/frontend/Frontend Design Standards.md`
  - `docs/frontend/Design System Basics.md`

## 3. Backend-to-Frontend Connectivity Matrix

### 3.1 Connected end-to-end
- Auth register/login
  - Backend endpoints are called from `/register` and `/login`.
- POI list/detail
  - `/pois` -> `GET /regions/galle/pois`
  - `/pois/[id]` -> `GET /pois/:id`
- Listings list/detail
  - `/listings` -> `GET /regions/galle/listings`
  - `/listings/[id]` -> `GET /listings/:id`
- Reviews on POI detail
  - Review list/create/report connected in `PoiReviewsSection`.

### 3.2 Implemented in backend but not connected in frontend
- `GET /api/v1/regions`
- `GET /api/v1/regions/:slug/tips`
- `GET /api/v1/regions/:slug/foods`
- `GET /api/v1/regions/:slug/events`
- `POST /api/v1/auth/refresh`
- Admin review moderation endpoints
  - `GET /api/v1/admin/review-reports`
  - `PATCH /api/v1/admin/reviews/:id/status`
- `GET /api/v1/admin/ping`

### 3.3 Frontend shells not fully integrated
- `/itinerary`
  - UI is placeholder; no real itinerary generation API call.
- `/admin`
  - Shell exists; no CRUD/moderation dashboard UI yet.

## 4. Missing Work by MVP Requirement

### 4.1 Missing or partial functional requirements
- Itinerary generation endpoint + save itinerary end-to-end UI/API flow
- Profile preferences UI + backend integration
- Admin CRUD for content (POIs/Tips/Foods/Events/Listings)
- Admin review moderation UI
- Public pages for Tips/Foods/Events

### 4.2 Security and auth gaps to close before production
- Middleware currently checks `role` cookie only; move to validated server session/JWT strategy
- Add secure cookie strategy for auth (httpOnly for tokens where applicable)
- Add refresh-token based silent re-auth on frontend

## 5. Development Handoff Notes

### 5.1 If you are a backend developer
- Prioritize adding `ItineraryController` and API contracts for generate/save/list itinerary.
- Add admin CRUD endpoints and tests for content modules.
- Keep API docs updated in `docs/API.md` whenever endpoint contracts change.

### 5.2 If you are a frontend developer
- Use existing API client in `apps/web/src/lib/api-client.ts`.
- Build pages for tips/foods/events and wire to existing content endpoints.
- Build admin moderation screens against review admin endpoints.
- Redesign itinerary page using the Figma handoff in `docs/frontend/Figma Handoff Brief.md`.

### 5.3 If you are QA
- Start from `docs/qa/QA Checklist.md` and `docs/qa/Auth Test Cases.md`.
- Add regression tests for:
  - POI detail with invalid id -> 404 page behavior
  - admin route role protection
  - review create/report auth enforcement
