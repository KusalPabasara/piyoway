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

### Users / Profile
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/profile`
- `POST /api/v1/users/profile/photo`
- `POST /api/v1/users/profile/cover`

Profile update payload supports `fullName`, `country`, `profilePhotoUrl`, `coverPhotoUrl`, `travelStyle`, `budgetRange`, `themePreference`, `interests`, and `constraints`.
`themePreference` accepts `SYSTEM`, `LIGHT`, or `DARK`.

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
- `POST /api/v1/services/upload-image` (multipart `file`, optional `folder`)
- `POST /api/v1/guides/apply`
- `POST /api/v1/services/transport/apply`
- `POST /api/v1/services/hotels/apply`
- `POST /api/v1/services/restaurants/apply`
- `GET /api/v1/guides/me`
- `POST /api/v1/guides/me/requests`
- `DELETE /api/v1/guides/me/requests/:id`
- `GET /api/v1/admin/YourServices?page=&limit=&status=&regionSlug=&type=`
- `POST /api/v1/admin/YourServices`
- `PATCH /api/v1/admin/YourServices/:id`
- `DELETE /api/v1/admin/YourServices/:id`
- `PATCH /api/v1/admin/YourServices/:id/status`
- `GET /api/v1/admin/guide-applications?page=&limit=&status=&serviceType=`
- `PATCH /api/v1/admin/guide-applications/:id`
- `GET /api/v1/admin/guide-requests?page=&limit=&status=&type=`
- `PATCH /api/v1/admin/guide-requests/:id`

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

## Example (Guide application request body)
```json
{
  "fullName": "Nadeesha Perera",
  "email": "nadeesha@example.com",
  "phone": "+94 77 123 4567",
  "whatsapp": "+94 77 123 4567",
  "languages": ["English", "Sinhala"],
  "certifications": ["SLTDA Licensed Guide"],
  "specializationAreas": ["Heritage", "Food Tours"],
  "workingAreas": ["Galle", "Matara"],
  "islandWide": false,
  "experienceStartYear": 2018,
  "profileImage": "https://example.com/guide.jpg",
  "preferredContact": "whatsapp",
  "pricingAmount": 70,
  "pricingCurrency": "USD",
  "pricingUnit": "day",
  "pricingInfo": "USD 70/day",
  "bio": "Heritage and local culture guide based in Galle."
}
```

## Example (Guide self-service profile payload)
```json
{
  "success": true,
  "data": {
    "application": {
      "id": "cmguideapp001",
      "status": "APPROVED",
      "workingAreas": ["Galle", "Matara"],
      "specializationAreas": ["Heritage", "Food Tours"],
      "pricingAmount": 70,
      "pricingCurrency": "USD",
      "pricingUnit": "day"
    },
    "guide": {
      "id": "cmguide001",
      "name": "Nadeesha Perera",
      "bio": "Heritage and local culture guide based in Galle.",
      "experienceStartYear": 2018,
      "workingAreas": ["Galle", "Matara"],
      "specializationAreas": ["Heritage", "Food Tours"],
      "contactPreference": "whatsapp"
    },
    "requests": [
      {
        "id": "cmrequest001",
        "type": "PROFILE_UPDATE",
        "status": "PENDING",
        "subject": "Guide profile update request",
        "createdAt": "2026-03-25T17:10:00.000Z"
      }
    ]
  }
}
```

## Example (Guide request submit)
```json
{
  "type": "UNSIGN",
  "subject": "Guide offboarding request",
  "reason": "Unavailable for the next two months",
  "message": "Please pause my public guide listing while I am unavailable."
}
```

## Example (Admin guide request review)
```json
{
  "status": "APPROVED",
  "adminNotes": "Confirmed with guide and paused public listing."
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
- Guide pricing is required for both applications and admin-managed guide listings.
- Guide ratings are validated in the `0-5` range.
- Guide self-service changes use an approval queue: profile updates, offboarding requests, and support/problem reports all go through `guide-requests`.
- `reviewSentiment` uses ratings `>= 4` as positive and `<= 2` as negative.

## Notes
- Global response wrapper is enforced.
- DTO validation is enforced on all endpoints.
- Baseline global rate limiting is enabled.
- Discover content now stores category-specific repeated records in typed child tables:
  - `DiscoverRecommendation`
  - `DiscoverNearbyPlace`
- Local development should use `DATABASE_URL` and `DIRECT_URL` against the local PostgreSQL container.
- Supabase deployment should keep `DATABASE_URL` on the pooled connection and `DIRECT_URL` on the direct connection, then run `npx prisma migrate deploy` during deployment.
