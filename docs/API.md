# API Change Log / Index

This file tracks API changes introduced during implementation and links to full specifications.

## Canonical MVP Specification
- `docs/API Specification (NestJS) — Galle MVP Piyoway.md`

## Implemented Endpoints (Current)

### Health
- `GET /api/v1/health`
  - Success: `{ "success": true, "data": { "status": "ok", "service": "piyoway-api" } }`

### Auth
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`

### Content Read APIs (Day 3)
- `GET /api/v1/regions`
- `GET /api/v1/regions/:slug/pois?page=&limit=&category=&q=`
- `GET /api/v1/pois/:id`
- `GET /api/v1/regions/:slug/tips?page=&limit=`
- `GET /api/v1/regions/:slug/foods?page=&limit=`
- `GET /api/v1/regions/:slug/events?page=&limit=`

### Admin Skeleton
- `GET /api/v1/admin/ping` (ADMIN only)

## Sample Responses

### GET /api/v1/regions/galle/pois?page=1&limit=2
```json
{
  "success": true,
  "data": {
    "region": { "id": "...", "slug": "galle", "name": "Galle" },
    "items": [
      {
        "id": "seed-poi-galle-fort",
        "title": "Galle Fort",
        "shortDesc": "UNESCO heritage fort area",
        "bestTime": "Late afternoon",
        "durationMin": 120,
        "warnings": ["Watch traffic in narrow streets"],
        "equipment": ["water", "hat"],
        "category": { "slug": "heritage", "name": "Heritage" }
      }
    ],
    "page": 1,
    "limit": 2,
    "total": 10
  }
}
```

### GET /api/v1/pois/seed-poi-galle-fort
```json
{
  "success": true,
  "data": {
    "id": "seed-poi-galle-fort",
    "title": "Galle Fort",
    "bestTime": "Late afternoon",
    "durationMin": 120,
    "warnings": ["Watch traffic in narrow streets"],
    "equipment": ["water", "hat"],
    "region": { "slug": "galle", "name": "Galle" },
    "category": { "slug": "heritage", "name": "Heritage" }
  }
}
```

## Notes
- Global response wrapper remains enforced.
- Pagination defaults: `page=1`, `limit=20`, max `limit=50`.
- Added indexes for content query paths to keep list endpoints fast.
