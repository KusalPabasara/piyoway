# API Change Log / Index

This file tracks API changes introduced during implementation and links to full specifications.

## Canonical MVP Specification
- `docs/API Specification (NestJS) — Galle MVP Piyoway.md`

## Implemented Endpoints (Current)

### Health
- `GET /api/v1/health`

### Auth
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`

### Content Read APIs
- `GET /api/v1/regions`
- `GET /api/v1/regions/:slug/pois?page=&limit=&category=&q=`
- `GET /api/v1/pois/:id`
- `GET /api/v1/regions/:slug/tips?page=&limit=`
- `GET /api/v1/regions/:slug/foods?page=&limit=`
- `GET /api/v1/regions/:slug/events?page=&limit=`

### Listings (Day 4)
- `GET /api/v1/regions/:slug/listings?page=&limit=&type=`
- `GET /api/v1/listings/:id`

### Reviews (Day 4)
- `POST /api/v1/reviews`
- `GET /api/v1/reviews?targetType=&targetId=&page=&limit=`
- `POST /api/v1/reviews/:id/report`

### Moderation (Day 4)
- `GET /api/v1/admin/review-reports?page=&limit=`
- `PATCH /api/v1/admin/reviews/:id/status`

## Example (Listings list)
```json
{
  "success": true,
  "data": {
    "region": { "slug": "galle", "name": "Galle" },
    "items": [
      {
        "id": "seed-listing-01",
        "type": "HOTEL",
        "name": "Fort Stay Galle",
        "contact": "+94-91-000-1001",
        "pricingRange": "MEDIUM",
        "description": "Boutique stay close to Galle Fort."
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 10
  }
}
```

## Notes
- Global response wrapper is enforced.
- DTO validation is enforced on all endpoints.
- Baseline global rate limiting is enabled.
