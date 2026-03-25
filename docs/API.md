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
- `GET /api/v1/weather?lat=&lng=&days=`
- `GET /api/v1/discover?category=`
- [x] `GET /api/v1/discover/:id`
- [x] `GET /api/v1/essentials` (AI country-specific)
- [x] `GET /api/v1/essentials/emergency` (Fixed DB)
- [x] `GET /api/v1/essentials/locations` (Fixed DB)
- [x] `GET /api/v1/essentials/phrases` (Fixed DB)

### Discover Admin
- `GET /api/v1/discover/admin?category=`
- `GET /api/v1/discover/admin/:id`
- `POST /api/v1/discover`
- `PATCH /api/v1/discover/:id`
- `DELETE /api/v1/discover/:id`

### Essentials Admin
- `GET /api/v1/admin/essentials/emergency`
- `POST /api/v1/admin/essentials/emergency`
- `PATCH /api/v1/admin/essentials/emergency/:id`
- `DELETE /api/v1/admin/essentials/emergency/:id`
- `GET /api/v1/admin/essentials/locations`
- `POST /api/v1/admin/essentials/locations`
- `PATCH /api/v1/admin/essentials/locations/:id`
- `DELETE /api/v1/admin/essentials/locations/:id`
- `GET /api/v1/admin/essentials/phrases`
- `POST /api/v1/admin/essentials/phrases`
- `PATCH /api/v1/admin/essentials/phrases/:id`
- `DELETE /api/v1/admin/essentials/phrases/:id`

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
- Discover content now stores category-specific repeated records in typed child tables:
  - `DiscoverRecommendation`
  - `DiscoverNearbyPlace`
- Local development should use `DATABASE_URL` and `DIRECT_URL` against the local PostgreSQL container.
- Supabase deployment should keep `DATABASE_URL` on the pooled connection and `DIRECT_URL` on the direct connection, then run `npx prisma migrate deploy` during deployment.
