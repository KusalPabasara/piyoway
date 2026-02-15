## **SRS — Tourist Guide Assistant (Galle MVP)**

**Version:** 1.0 (Prototype)

**Platform (Phase 1):** Website \+ PWA (mobile responsive)

**Backend:** NestJS \+ PostgreSQL (Prisma)

**Target Area:** Galle (Pilot/MVP)

**Goal:** Validate product with client feedback, then expand to full Sri Lanka \+ native apps.

---

# **1\. Introduction**

## **1.1 Purpose**

This Software Requirements Specification (SRS) defines the requirements for a **Tourist Guide Assistant** system that supports tourists **before arrival → during travel → departure** in Sri Lanka. The MVP focuses on **Galle** and will be delivered as a **responsive website \+ PWA**. The system provides curated guidance, itinerary suggestions, listings, and reviews with an admin-managed content workflow.

## **1.2 Scope**

The MVP will allow tourists to:

* Create an account and select **country \+ travel style \+ interests \+ dates \+ constraints**.  
* View **Galle travel guidance**: places, heritage, tips, safety/scam avoidance, food specialties, transport guidance, events.  
* Get an **AI-assisted itinerary suggestion** (rules \+ scoring based) with an explanation.  
* View **static listings**: hotels, guides, vehicle/bike rentals (contact info only, no booking/payment in MVP).  
* Add **reviews** for places and listings (with reporting/moderation).

Admin users will:

* Manage content (CRUD) for Galle: POIs, tips, foods, events, listings.  
* Moderate reviews and manage reported content.

## **1.3 Definitions (short)**

* **POI:** Point of Interest (place to visit: beach, heritage site, etc.)  
* **PWA:** Progressive Web App (offline-capable web app installable on phone)  
* **Itinerary:** Day-by-day plan (morning/afternoon/evening)  
* **Listing:** Hotel/Guide/Rental provider information  
* **Constraints:** User limits (budget, mobility restrictions, time limits, etc.)

## **1.4 Product Context**

This MVP is a pilot for a commercial platform. The system must be designed so it can later support:

* Multiple regions across Sri Lanka  
* Booking/hiring guides and rentals  
* Payments and provider dashboards  
* Native iOS/Android apps

---

# **2\. Overall Description**

## **2.1 User Classes**

1. **Guest Tourist**  
   * Can browse some content, but cannot create reviews or save itineraries.  
2. **Registered Tourist**  
   * Full features: preferences, itinerary generation, saved plans, reviews.  
3. **Admin / Content Editor**  
   * Create and maintain content for the region.  
4. **Moderator (optional role in MVP)**  
   * Review reports, hide/remove abusive content.

## **2.2 Operating Environment**

* Web browsers (mobile \+ desktop)  
* PWA installation on Android/iOS (via browser install)  
* Backend hosted on a VPS using Docker and reverse proxy (Nginx)

## **2.3 Design Constraints**

* MVP scope limited to **Galle region** only.  
* No booking/payment; listings are informational (contact-based).  
* Content accuracy is “best effort” with disclaimers.  
* System must remain fast on typical tourist mobile networks.

## **2.4 Assumptions & Dependencies**

* Client/admin will provide initial curated data for Galle or approve collected content.  
* Map service availability depends on chosen provider (OSM/MapLibre or Google Maps).  
* Future phases may require third-party integrations (payments, transport APIs, etc.).

---

# **3\. Functional Requirements (MVP)**

## **3.1 Authentication & User Profile**

**FR-01 Registration**

* System shall allow a user to register using email and password.  
* System shall verify email (optional for MVP; recommended).

**FR-02 Login/Logout**

* System shall allow login and logout securely (JWT \+ refresh tokens).

**FR-03 Profile Preferences**

* System shall allow users to set:  
  * Country  
  * Travel style (solo/couple/group)  
  * Interests (beach, heritage, food, nightlife, nature, shopping, etc.)  
  * Budget range (low/medium/high)  
  * Constraints (examples: “avoid hiking”, “kid-friendly”, “limited walking”, “nightlife allowed: yes/no”)

**FR-04 Saved Trips**

* System shall allow users to save itineraries for later viewing.

---

## **3.2 Visa / Pre-Arrival Guidance (MVP-lite)**

**FR-10 Country Visa Info Page**

* System shall show a visa/document guidance section by country.  
* MVP approach: curated checklist per supported country group (not necessarily every country at launch).

**FR-11 Disclaimer**

* System shall display disclaimer that visa requirements can change and recommend checking official sources.

---

## **3.3 Arrival & Safety Guidance**

**FR-20 Arrival Checklist**

* System shall provide an arrival checklist:  
  * SIM card guidance  
  * Cash/ATM guidance  
  * Basic insurance recommendation  
  * Emergency numbers  
  * Common scam warnings

**FR-21 Rough Pricing Guidance**

* System shall show rough price ranges for essential items (curated ranges).

---

## **3.4 Galle Content Browsing**

**FR-30 Browse POIs**

* System shall allow users to browse POIs in Galle by category and tags (heritage, beaches, food, shopping, activities).  
* Each POI shall include:  
  * Description  
  * Location (map link)  
  * Recommended time to visit  
  * Duration estimate  
  * Equipment tips (e.g., sunscreen, shoes)  
  * Warnings (scams, safety, dress code, weather notes)  
  * Price level (free/low/medium/high)

**FR-31 Food & Local Specialties**

* System shall show food items and specialty products associated with Galle and/or specific areas.

**FR-32 Events & Cultural Activities**

* System shall show curated events (e.g., cultural shows, festivals) for Galle, with date ranges when known.

**FR-33 Transport Guidance**

* System shall show transport options for Galle content:  
  * Public (bus/train) general guidance  
  * Private/cab services guidance  
  * Rental suggestions  
* MVP: show recommended transport method \+ rough costs and warnings (not real-time ticketing).

---

## **3.5 Itinerary Suggestion (AI-assisted)**

**FR-40 Itinerary Input**

* System shall collect from user:  
  * Trip dates or number of days  
  * Start location (optional: “Galle city” default)  
  * Interests, budget, constraints  
  * Travel style

**FR-41 Generate Itinerary**

* System shall generate a day-by-day plan with time blocks:  
  * Morning / Afternoon / Evening  
  * POIs \+ suggested food experiences  
  * Notes: best time, warnings, what to carry

**FR-42 Explain Suggestions**

* System shall provide a short explanation of why items were chosen (based on matched interests and constraints).  
* MVP uses rules/scoring; later can use LLM for natural language only (grounded in DB).

**FR-43 Save Itinerary**

* System shall allow registered users to save itinerary and access later.

---

## **3.6 Listings (Hotels / Guides / Rentals)**

**FR-50 Browse Listings**

* System shall allow users to browse listings by type:  
  * Hotels  
  * Guides  
  * Vehicle rental / bike rental

**FR-51 Listing Details**

* Each listing shall show:  
  * Name  
  * Type  
  * Contact details  
  * Basic description/services  
  * Approx price range (if provided)  
  * Disclaimer: not a booking platform yet

---

## **3.7 Reviews & Reporting**

**FR-60 Create Reviews**

* Registered users shall be able to leave a rating \+ text review for:  
  * POIs  
  * Listings

**FR-61 View Reviews**

* Users shall be able to view reviews per POI/listing with sorting (recent/highest rating).

**FR-62 Report Reviews**

* Users shall be able to report a review (spam/abuse/fake).

**FR-63 Moderation**

* Admin/moderator shall be able to hide/remove reviews and view reports.

---

## **3.8 Admin Content Management**

**FR-70 Admin Login**

* Only admin users can access admin endpoints/pages.

**FR-71 CRUD Content**

* Admin shall create/update/delete:  
  * POIs  
  * Tips  
  * Foods  
  * Events  
  * Listings  
  * Categories/tags

**FR-72 Publish Workflow (simple)**

* Content shall support status: Draft / Published.

**FR-73 Analytics (MVP basic)**

* Admin shall view basic counts (users, POIs, reviews). Advanced analytics later.

---

# **4\. Non-Functional Requirements**

## **4.1 Performance**

* NFR-01: 95% of page loads should complete within a reasonable time on 4G mobile (target: \~2–3 seconds for cached pages).  
* NFR-02: API responses for common read endpoints should be optimized with DB indexes and pagination.

## **4.2 Availability & Reliability**

* NFR-03: System should be deployable with zero-downtime strategy where possible (rolling restart).  
* NFR-04: Backups for PostgreSQL must be scheduled (daily at minimum).

## **4.3 Security**

* NFR-05: Passwords must be hashed (bcrypt/argon2).  
* NFR-06: JWT access token \+ refresh token mechanism.  
* NFR-07: Role-based access control for admin routes.  
* NFR-08: Input validation on all endpoints; prevent SQL injection via ORM.  
* NFR-09: Rate-limiting on auth endpoints.

## **4.4 Privacy**

* NFR-10: Collect minimal personal data (email \+ preferences only).  
* NFR-11: Provide clear privacy notice in the app.

## **4.5 Maintainability**

* NFR-12: Modular NestJS structure with consistent coding standards.  
* NFR-13: API documented with Swagger.  
* NFR-14: Unit tests for itinerary engine and key services.

## **4.6 Usability**

* NFR-15: Mobile-first UI, readable content, simple navigation.  
* NFR-16: PWA offline caching for core content pages and saved itineraries.

## **4.7 Scalability**

* NFR-17: Database schema must support adding new regions without redesign.  
* NFR-18: Support for future booking/payments without breaking core architecture.

---

# **5\. System Interfaces**

## **5.1 User Interface (Web/PWA)**

Key screens:

* Home (Galle highlights)  
* Sign up / Login  
* Preferences/Profile  
* POI list \+ POI detail  
* Food list \+ detail  
* Tips (arrival/safety/scams)  
* Events list  
* Listings list \+ detail  
* Itinerary generator \+ itinerary view \+ saved itineraries  
* Reviews (create/view/report)  
* Admin dashboard \+ content editor

## **5.2 External APIs (MVP optional)**

* Maps provider (OSM/MapLibre or Google)  
* Email service (verification/forgot password) – optional MVP

---

# **6\. Data Requirements (MVP logical model)**

## **6.1 Core Entities**

* User (id, email, passwordHash, role)  
* Profile (userId, country, travelStyle, interests\[\], budgetRange, constraints\[\])  
* Region (id, name \= “Galle”)  
* Category (id, name)  
* Tag (id, name)  
* POI (id, regionId, title, description, lat/lng, bestTime, duration, warnings, equipment, priceLevel, status)  
* FoodItem (id, regionId, name, description, tags)  
* Tip (id, regionId, type, content, status)  
* Event (id, regionId, name, dateRange, description, status)  
* Listing (id, regionId, type, name, contact, pricingRange, description, status)  
* Review (id, userId, targetType, targetId, rating, text, status, createdAt)  
* Report (id, reviewId, userId, reason, createdAt)  
* Itinerary (id, userId, regionId, startDate, daysCount, preferencesSnapshot, createdAt)  
* ItineraryItem (id, itineraryId, dayNumber, timeBlock, poiId, notes)

---

# **7\. Quality & Acceptance Criteria (MVP)**

The MVP is accepted when:

1. A tourist can **register/login** and set preferences.  
2. The user can browse **Galle POIs, tips, foods, events** with usable mobile UI.  
3. The user can generate a **2–5 day itinerary** and see a structured plan.  
4. The user can **save** the itinerary and view later.  
5. The user can browse **hotel/guide/rental listings** and see contact info.  
6. Reviews work for POIs/listings and can be **reported**.  
7. Admin can create/edit/publish content and **moderate** reviews.  
8. System is deployed to VPS with HTTPS and stable availability for client demo.

---

# **8\. Practical Implementation Notes (so your MVP stays realistic)**

## **8.1 Keep MVP AI simple but impressive**

* Use **rules \+ scoring** with tags (cheap, reliable, explainable).  
* Add explanation text like:  
  “Chosen because you selected heritage \+ food and you prefer low budget.”

## **8.2 Content quality matters more than code in tourism**

* Build a structured content template for POIs (title, description, best time, warnings, duration, cost).  
* Content should be reviewed by at least 1 person for accuracy.

## **8.3 Avoid risky features in MVP**

* No live ticket prices unless you have a reliable data source.  
* Show “rough ranges” \+ disclaimers.

---

# **9\. Team Workload Distribution (Prototype)**

**Strong (2)**

* **Tech Lead:** NestJS architecture, Prisma schema, Auth/RBAC, deployment  
* **AI/Logic Lead:** Itinerary engine, scoring rules, integration with frontend

**Medium (2)**

* **Frontend Lead:** Next.js \+ PWA \+ main UI flows  
* **Admin/Moderation Lead:** Admin dashboard \+ content CRUD \+ review moderation

**Lower workload (4)**

* Content collection \+ validation (Galle POIs/foods/tips)  
* QA testing \+ test cases  
* Documentation writing (SRS final formatting, user/admin guide)  
* UI polishing \+ responsiveness

---



# 10. Implementation Mapping (Day 4 Status)

Implemented endpoint mapping for current MVP progress:

- FR-50/FR-51 Listings:
  - `GET /api/v1/regions/:slug/listings`
  - `GET /api/v1/listings/:id`
- FR-60/FR-61 Reviews create/view:
  - `POST /api/v1/reviews`
  - `GET /api/v1/reviews`
- FR-62 Report review:
  - `POST /api/v1/reviews/:id/report`
- FR-63 Moderation:
  - `GET /api/v1/admin/review-reports`
  - `PATCH /api/v1/admin/reviews/:id/status`

Current UI mapping:
- Public listings pages: `/listings`, `/listings/[id]`
- POI review display and create/report actions on `/pois/[id]`

Notes:
- DTO validation is globally enforced.
- Baseline rate limiting is enabled via Nest throttler.
- Listings remain informational only in MVP (no booking/payment flow).
