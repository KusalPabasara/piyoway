## **API Specification (NestJS) — Galle MVP**

**Base URL:** https://\<domain\>/api/v1

**Auth:** JWT access token (Authorization: Bearer \<token\>) \+ refresh token

**Response style:** JSON

**Pagination:** page, limit (default page=1, limit=20)

**Errors:** consistent error format (shown below)

---

# **1\) Common API conventions**

## **1.1 Standard response (success)**

{  
  "success": true,  
  "data": { }  
}

## **1.2 Standard response (error)**

{  
  "success": false,  
  "error": {  
    "code": "VALIDATION\_ERROR",  
    "message": "Invalid input",  
    "details": \[  
      { "field": "email", "issue": "must be a valid email" }  
    \]  
  }  
}

### **Error codes (recommended)**

* VALIDATION\_ERROR (400)  
* UNAUTHORIZED (401)  
* FORBIDDEN (403)  
* NOT\_FOUND (404)  
* CONFLICT (409)  
* RATE\_LIMITED (429)  
* INTERNAL\_ERROR (500)

---

# **2\) Authentication APIs**

## **2.1 Register**

**POST** /auth/register

**Auth:** No

**Body**

{ "email": "user@gmail.com", "password": "StrongPass123\!" }

**201 Response**

{  
  "success": true,  
  "data": {  
    "user": { "id": "cuid", "email": "user@gmail.com", "role": "TOURIST" },  
    "accessToken": "jwt",  
    "refreshToken": "jwt\_refresh"  
  }  
}

**Errors**

* 409 CONFLICT email already exists

---

## **2.2 Login**

**POST** /auth/login

**Body**

{ "email": "user@gmail.com", "password": "StrongPass123\!" }

**200 Response**

{  
  "success": true,  
  "data": {  
    "user": { "id": "cuid", "email": "user@gmail.com", "role": "TOURIST" },  
    "accessToken": "jwt",  
    "refreshToken": "jwt\_refresh"  
  }  
}

**Errors**

* 401 UNAUTHORIZED

---

## **2.3 Refresh token**

**POST** /auth/refresh

**Body**

{ "refreshToken": "jwt\_refresh" }

**200 Response**

{  
  "success": true,  
  "data": {  
    "accessToken": "new\_jwt",  
    "refreshToken": "new\_refresh"  
  }  
}  
---

## **2.4 Logout**

**POST** /auth/logout

**Auth:** Yes

**Body (optional)**:

{ "refreshToken": "jwt\_refresh" }

**200 Response**

{ "success": true, "data": { "loggedOut": true } }  
Implementation note: store refresh tokens hashed (recommended). Logout revokes token.  
---

# **3\) User/Profile APIs**

## **3.1 Get current user profile**

**GET** /me

**Auth:** Yes

**200 Response**

{  
  "success": true,  
  "data": {  
    "user": { "id": "cuid", "email": "user@gmail.com", "role": "TOURIST" },  
    "profile": {  
      "country": "Germany",  
      "travelStyle": "COUPLE",  
      "budgetRange": "MEDIUM",  
      "interests": \["heritage", "food"\],  
      "constraints": \["avoid\_hiking"\]  
    }  
  }  
}  
---

## **3.2 Update profile/preferences**

**PATCH** /me/profile

**Auth:** Yes

**Body**

{  
  "country": "Germany",  
  "travelStyle": "COUPLE",  
  "budgetRange": "MEDIUM",  
  "interests": \["heritage", "food", "beach"\],  
  "constraints": \["avoid\_hiking", "kid\_friendly"\]  
}

**200 Response**

{ "success": true, "data": { "updated": true } }  
---

# **4\) Regions & Content APIs**

## **4.1 List regions (MVP: Galle only)**

**GET** /regions

**Auth:** No

**200 Response**

{  
  "success": true,  
  "data": \[  
    { "id": "r1", "slug": "galle", "name": "Galle", "status": "PUBLISHED" }  
  \]  
}

## **4.2 Get region by slug**

**GET** /regions/:slug

Example: /regions/galle

---

# **5\) POIs APIs**

## **5.1 List POIs in a region**

**GET** /regions/:slug/pois

**Query params**

* category (optional slug)  
* tags (optional comma-separated tag slugs)  
* priceLevel (optional: FREE|LOW|MEDIUM|HIGH)  
* q (optional text search \- MVP can do title contains)  
* page, limit

**200 Response**

{  
  "success": true,  
  "data": {  
    "items": \[  
      {  
        "id": "p1",  
        "title": "Galle Fort",  
        "shortDesc": "Historic fort area",  
        "category": { "slug": "heritage", "name": "Heritage" },  
        "priceLevel": "FREE",  
        "tags": \["heritage", "sunset"\],  
        "images": \["https://..."\]  
      }  
    \],  
    "page": 1,  
    "limit": 20,  
    "total": 53  
  }  
}  
---

## **5.2 Get POI details**

**GET** /pois/:id

**200 Response**

{  
  "success": true,  
  "data": {  
    "id": "p1",  
    "title": "Galle Fort",  
    "description": "....",  
    "lat": 6.032,  
    "lng": 80.217,  
    "bestTime": "Late afternoon",  
    "durationMin": 120,  
    "equipment": \["hat", "water"\],  
    "warnings": \["avoid unofficial guides"\],  
    "priceLevel": "FREE",  
    "images": \["https://..."\],  
    "tags": \["heritage", "sunset"\],  
    "reviewsSummary": { "avg": 4.6, "count": 128 }  
  }  
}  
---

# **6\) Tips / Foods / Events APIs**

## **6.1 Tips**

**GET** /regions/:slug/tips

Optional query: type=ARRIVAL|SAFETY|SCAM|...

**200 Response**

{  
  "success": true,  
  "data": \[  
    { "id": "t1", "type": "SCAM", "title": "Avoid tuk-tuk price scams", "content": "..." }  
  \]  
}

## **6.2 Foods**

**GET** /regions/:slug/foods

Optional query: tags=spicy,seafood

## **6.3 Events**

**GET** /regions/:slug/events

Optional query: from=2026-02-01\&to=2026-03-01

---

# **7\) Listings APIs**

## **7.1 List listings**

**GET** /regions/:slug/listings

Query:

* type=HOTEL|GUIDE|RENTAL  
* page, limit

**200 Response**

{  
  "success": true,  
  "data": {  
    "items": \[  
      {  
        "id": "l1",  
        "type": "HOTEL",  
        "name": "ABC Hotel",  
        "pricingRange": "LKR 12,000–18,000/night",  
        "phone": "+94...",  
        "website": "https://...",  
        "status": "PUBLISHED"  
      }  
    \],  
    "page": 1,  
    "limit": 20,  
    "total": 10  
  }  
}

## **7.2 Get listing details**

**GET** /listings/:id

---

# **8\) Itinerary APIs**

## **8.1 Generate itinerary (AI-assisted)**

**POST** /itineraries/generate

**Auth:** Yes

**Body**

{  
  "regionSlug": "galle",  
  "daysCount": 3,  
  "startDate": "2026-02-20",  
  "travelStyle": "COUPLE",  
  "budgetRange": "MEDIUM",  
  "interests": \["heritage", "food", "beach"\],  
  "constraints": \["avoid\_hiking"\]  
}

**200 Response**

{  
  "success": true,  
  "data": {  
    "explanation": "Selected places match your heritage \+ food interests and avoid hiking-heavy activities.",  
    "days": \[  
      {  
        "dayNumber": 1,  
        "items": \[  
          { "timeBlock": "MORNING", "poiId": "p1", "title": "Galle Fort", "notes": "Best in morning; carry water" },  
          { "timeBlock": "AFTERNOON", "poiId": "p2", "title": "Maritime Museum", "notes": "Indoor option; good for midday heat" },  
          { "timeBlock": "EVENING", "poiId": "p3", "title": "Sunset walk", "notes": "Avoid unofficial guides; keep valuables safe" }  
        \]  
      }  
    \]  
  }  
}  
---

## **8.2 Save itinerary**

**POST** /itineraries

**Auth:** Yes

**Body**

{  
  "regionSlug": "galle",  
  "startDate": "2026-02-20",  
  "daysCount": 3,  
  "preferencesSnapshot": {  
    "travelStyle": "COUPLE",  
    "budgetRange": "MEDIUM",  
    "interests": \["heritage","food","beach"\],  
    "constraints": \["avoid\_hiking"\]  
  },  
  "items": \[  
    { "dayNumber": 1, "timeBlock": "MORNING", "poiId": "p1", "notes": "Carry water", "sortOrder": 0 }  
  \]  
}

**201 Response**

{ "success": true, "data": { "id": "it1" } }  
---

## **8.3 Get saved itineraries (list)**

**GET** /itineraries

**Auth:** Yes

Query: page, limit

## **8.4 Get itinerary by id**

**GET** /itineraries/:id

**Auth:** Yes (owner only)

---

# **9\) Reviews APIs**

## **9.1 Create review**

**POST** /reviews

**Auth:** Yes

**Body**

{  
  "targetType": "POI",  
  "targetId": "p1",  
  "rating": 5,  
  "text": "Amazing place. Go at sunset\!"  
}

**201 Response**

{ "success": true, "data": { "id": "rev1", "status": "VISIBLE" } }

Validation:

* rating must be 1–5  
* optional minimum length for text

---

## **9.2 List reviews for a target**

**GET** /reviews

Query:

* targetType=POI|LISTING  
* targetId=\<id\>  
* sort=recent|top  
* page, limit

---

## **9.3 Report a review**

**POST** /reviews/:id/report

**Auth:** Yes

**Body**

{ "reason": "Spam / fake review" }

**201 Response**

{ "success": true, "data": { "reported": true } }

Errors:

* 409 if same user already reported that review (unique constraint)

---

# **10\) Admin APIs (RBAC)**

All admin endpoints require:

* Authorization: Bearer \<token\>  
* user role ADMIN (or MODERATOR for moderation endpoints)

## **10.1 Create POI**

**POST** /admin/pois

**Body** (example)

{  
  "regionSlug": "galle",  
  "categorySlug": "heritage",  
  "title": "Galle Fort",  
  "shortDesc": "Historic fort area",  
  "description": "....",  
  "lat": 6.032,  
  "lng": 80.217,  
  "bestTime": "Late afternoon",  
  "durationMin": 120,  
  "equipment": \["hat", "water"\],  
  "warnings": \["avoid unofficial guides"\],  
  "priceLevel": "FREE",  
  "status": "PUBLISHED",  
  "tagSlugs": \["heritage","sunset"\],  
  "images": \["https://..."\]  
}

## **10.2 Update POI**

**PATCH** /admin/pois/:id

## **10.3 Publish/Unpublish POI**

**PATCH** /admin/pois/:id/status

Body: { "status": "DRAFT" }

## **10.4 Manage Tips/Foods/Events/Listings**

* POST /admin/tips  
* PATCH /admin/tips/:id  
* POST /admin/foods  
* PATCH /admin/foods/:id  
* POST /admin/events  
* PATCH /admin/events/:id  
* POST /admin/listings  
* PATCH /admin/listings/:id

## **10.5 View review reports**

**GET** /admin/review-reports?page=\&limit=

## **10.6 Hide/Unhide review**

**PATCH** /admin/reviews/:id/status

Body: { "status": "HIDDEN" }

---

# **11\) Health & Meta APIs**

## **11.1 Health check**

**GET** /health

Returns DB connectivity status.

---

# **12\) DTO validation rules (important)**

In NestJS, enforce using Pipes:

* RegisterDto: email format \+ password policy  
* CreateReviewDto: rating 1..5, targetType enum, targetId non-empty  
* GenerateItineraryDto: daysCount 1..14, regionSlug required, interests max length  
* AdminCreatePoiDto: required fields \+ arrays size limit

---

# **13\) Security & access rules summary**

* Guests: read-only content endpoints  
* Registered: itinerary generate/save, review create/report, view own itineraries  
* Admin: CRUD \+ publish \+ moderation  
* Rate limit: auth endpoints, review creation, report creation

---

