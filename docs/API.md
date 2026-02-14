# API Change Log / Index

This file tracks API changes introduced during implementation and links to full specifications.

## Canonical MVP Specification
- `docs/API Specification (NestJS) — Galle MVP Piyoway.md`

## Implemented Endpoints (Current)
- `GET /api/v1/health`
  - Success: `{ "success": true, "data": { "status": "ok", "service": "piyoway-api" } }`
- `POST /api/v1/auth/register`
  - Body: `{ "email": "user@example.com", "password": "Password123" }`
  - Success: user + accessToken + refreshToken
- `POST /api/v1/auth/login`
  - Body: `{ "email": "user@example.com", "password": "Password123" }`
  - Success: user + accessToken + refreshToken
- `POST /api/v1/auth/refresh`
  - Body: `{ "refreshToken": "..." }`
  - Success: rotated accessToken + refreshToken
- `GET /api/v1/admin/ping`
  - Guarded endpoint for RBAC skeleton (`ADMIN` role only)

## Runtime Docs
- Swagger UI: `/api/docs`

## Notes
- API response wrapper is enforced globally.
- Auth uses JWT access and refresh token rotation.
