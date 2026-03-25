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

### Discover Content
- `GET /api/v1/discover?page=&limit=&category=&highlighted=&q=`
- `GET /api/v1/discover/:slug`
- `GET /api/v1/admin/discover?page=&limit=&category=&status=&q=`
- `POST /api/v1/admin/discover`
- `PATCH /api/v1/admin/discover/:id`
- `DELETE /api/v1/admin/discover/:id`
- `PATCH /api/v1/admin/discover/:id/status`

### Listings (Day 4)
- `GET /api/v1/regions/:slug/listings?page=&limit=&type=`
- `GET /api/v1/listings/:id`

### Guides + Guide Applications
- `POST /api/v1/guides/apply`
- `GET /api/v1/admin/guides?page=&limit=&status=&regionSlug=`
- `POST /api/v1/admin/guides`
- `PATCH /api/v1/admin/guides/:id`
- `DELETE /api/v1/admin/guides/:id`
- `PATCH /api/v1/admin/guides/:id/status`
- `GET /api/v1/admin/guide-applications?page=&limit=&status=`
- `PATCH /api/v1/admin/guide-applications/:id`

### Reviews (Day 4)
- `POST /api/v1/reviews`
- `GET /api/v1/reviews?targetType=&targetId=&page=&limit=`
- `POST /api/v1/reviews/:id/report`

### Moderation (Day 4)
- `GET /api/v1/admin/review-reports?page=&limit=`
- `PATCH /api/v1/admin/reviews/:id/status`

### Admin Dashboard + Metrics
- `GET /api/v1/admin/dashboard`
- `POST /api/v1/metrics/visits`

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

## Example (Guide application submit)
```json
{
  "success": true,
  "data": {
    "id": "cm8guideapp001",
    "status": "PENDING",
    "createdAt": "2026-03-25T10:45:00.000Z"
  }
}
```

## Example (Admin dashboard additions)
```json
{
  "success": true,
  "data": {
    "counts": {
      "totalUsers": 120,
      "totalPois": 42,
      "totalItineraries": 31,
      "totalReviews": 58,
      "activeTrips": 9,
      "totalGuides": 6,
      "totalVisitEvents": 214,
      "localUsers": 35,
      "foreignUsers": 85
    },
    "usersByCountry": [
      { "country": "Sri Lanka", "count": 35 },
      { "country": "Germany", "count": 11 }
    ],
    "deviceUsage": [
      { "device": "Mobile", "count": 151 },
      { "device": "Desktop", "count": 63 }
    ],
    "travelMonths": [
      { "month": "Jan", "count": 3 },
      { "month": "Feb", "count": 4 },
      { "month": "Mar", "count": 8 }
    ],
    "travelMonthSegments": [
      { "month": "Jan", "local": 1, "foreign": 2 },
      { "month": "Feb", "local": 2, "foreign": 2 },
      { "month": "Mar", "local": 3, "foreign": 5 }
    ],
    "travelTimes": [
      { "label": "Morning", "count": 10 },
      { "label": "Afternoon", "count": 7 },
      { "label": "Evening", "count": 4 }
    ],
    "mostAddedPlaces": [
      { "id": "poi_1", "title": "Galle Fort", "usageCount": 18 }
    ],
    "popularPaths": [
      { "path": "/explore", "count": 74 }
    ],
    "tripCartUsage": {
      "totalTripsCreated": 31,
      "tripsWithItems": 22,
      "completionRate": 71,
      "byStatus": [
        { "status": "PLANNING", "count": 14 }
      ]
    },
    "guideApplications": [
      { "status": "PENDING", "count": 3 },
      { "status": "APPROVED", "count": 2 },
      { "status": "REJECTED", "count": 1 }
    ],
    "guidesByProvince": [
      { "province": "Southern Coast", "count": 4 }
    ],
    "guidesByDistrict": [
      { "district": "Galle", "count": 3 }
    ],
    "guideSpecialization": [
      { "specialization": "Heritage", "count": 2 }
    ],
    "reviewSentiment": {
      "positive": 33,
      "neutral": 14,
      "negative": 11
    }
  }
}
```

Notes:
- `deviceUsage` and `uiUsage` are derived from recorded visit user-agents.
- `travelMonths` and `travelTimes` are derived from itinerary start dates and times.
- `travelMonthSegments` splits monthly travel plans into local and foreign user groups.
- `guidesByDistrict` is derived from approved guide application coverage areas.
- `reviewSentiment` uses ratings `>= 4` as positive and `<= 2` as negative.

## Notes
- Global response wrapper is enforced.
- DTO validation is enforced on all endpoints.
- Baseline global rate limiting is enabled.
