# Development Plan — 6 Devs (Galle MVP)
Date: 2026-03-24
Scope: implement requested missing features with minimal merge conflicts and balanced workload.

## 1) Current Implementation Snapshot (from codebase)
Backend (NestJS + Prisma)
- Auth: register/login/refresh implemented.
- Content: regions + POIs + tips + foods + events (read-only public endpoints).
- Listings: read-only list/detail by region.
- Reviews: create/list/report + admin moderation endpoints.
- Discover: full CRUD + admin list/detail endpoints.
- Admin: dashboard stats, users, POIs CRUD, reviews moderation, itineraries list, nearby services CRUD.
- Itinerary: service/scoring exists; no public HTTP endpoints yet.

Frontend (Next.js)
- Explore page: province-based filtering + map + POI cards + trip cart. District selection state exists but no explicit district picker UI.
- Discover page: admin toolbar + admin actions wired to discover admin endpoints.
- Guides page: static data only (no API/admin).
- Essentials page: static/AI-augmented travel essentials.
- Admin dashboard: basic stats (users, POIs, trips, reviews, active trips) + tables.

## 2) Missing Features To Implement (from request)
1) Explore: district filtering option (not just province).
2) Admin: manage guides (add/edit/publish) and guide applications (approve/reject).
3) Admin dashboard: enhanced statistics (user visits, most-added places, trip cart usage).
4) UI improvements: dark mode, logo update, polish for selected pages.
5) New page: Sri Lanka common info (emergency numbers, language help, key locations like hospital/police/train/bus), plus real-time weather for a selected place.
6) Nearby shopping places per location.
7) Guide registration flow: guide application + admin approval (no public “main” page required).
8) Mobile-specific layouts (not just responsive) where required.

## 3) Proposed New Page Name
- “Sri Lanka Essentials & Language Help”
  Rationale: combines emergency info, key locations, weather, and Sinhala phrases in one place.

## 4) Workstream Split (6 Devs, Equal + Low Conflict)
Note: each dev owns distinct file sets to avoid collisions. Shared files (Prisma schema, seed, docs/API.md) have a single owner per change window.

### Dev 1 — Explore + District Filter
Primary ownership
- Frontend: `apps/web/src/app/explore/*`, `apps/web/src/components/explore/*`
- Backend: POI/Content filtering (content module), NearbyService read endpoints
- Data: district/province datasets under `apps/web/src/data/geo/*`

Tasks
1. District filter UI: add district selector UI (dropdown or map click confirm) for desktop and mobile Explore, use existing district geo data and selectedDistrict state, and sync filter with URL params (optional).
2. Backend support (if needed): ensure POI API responses include `district` and any location fields, and add optional `district` query filter to `/regions/:slug/pois`.
3. Tests + docs: update `/docs/API.md` for new/changed endpoints and add minimal unit tests for new filter logic.

### Dev 2 — Mobile Layouts
Primary ownership
- Frontend: mobile-specific layouts in `apps/web/src/app/*` and shared components

Tasks
1. Mobile-specific layouts (not just responsive): implement distinct mobile layout/components for Explore, Discover, Guides, and Essentials pages (follow current code patterns for mobile views).
2. Mobile navigation polish: ensure headers/footers and navigation patterns match mobile layout needs.
3. Tests + docs: update `/docs/API.md` only if mobile-specific routing changes.

### Dev 3 — Essentials Data + New Page Content
Primary ownership
- Backend: content endpoints + seed data for essentials/emergency/language
- Frontend: “Sri Lanka Essentials & Language Help” page content sections

Tasks
1. Data model + seed: add emergency numbers, key locations types, and Sinhala phrase sets in seed/admin content (no AI-invented facts).
2. API endpoints: expose read-only public endpoints for essentials content.
3. Frontend wiring: render emergency info, key locations, and Sinhala helper sections.
4. Tests + docs: update `/docs/API.md` for new endpoints.

### Dev 4 — Guide Ecosystem + Admin Discover/Guide Management
Primary ownership
- Backend: new `guides` module, guide applications, admin review endpoints.
- Frontend: `apps/web/src/app/admin/*` (guides + applications)

Tasks
1. Guide application flow: add `GuideApplication` table (profile, languages, certifications, coverage area, pricing), add public endpoint to submit application (`/api/v1/guides/apply`), and add admin endpoints to review/approve/reject.
2. Admin CRUD for guides: use Listing type `GUIDE` or create `Guide` model (decide & document), create admin UI to create/edit/publish guide listings, and wire guides page to API instead of static data.
3. Discover admin polish: ensure admin discover CRUD is complete and consistent in UI.
4. Admin dashboard statistics enhancements: add metrics for user visits, most-added places, and trip-cart usage, and update backend admin stats endpoint + dashboard UI cards/charts.
5. Tests + docs: add unit tests for guide application workflow and update `/docs/API.md`.

### Dev 5 — UI Improvements + Theme + Logo
Primary ownership
- Frontend theme: `apps/web/src/styles/*`, `apps/web/src/components/layout/*`, `apps/web/src/app/*` (selected pages)
- Backend: weather proxy (if needed)

Tasks
1. Dark mode: add Tailwind theme tokens or DaisyUI theme switch, persist preference (localStorage), and add a header toggle.
2. Logo refresh: replace logo assets and update header/footer usage.
3. UI polish: improve discover/explore/essentials visual consistency.
4. Docs: note new page route in README or docs.

### Dev 6 — Nearby Shopping + Weather
Primary ownership
- Backend: NearbyService extensions + weather proxy (if needed)
- Frontend: POI detail widgets and weather UI

Tasks
1. Nearby shopping for a POI: extend NearbyService types to include shopping (e.g., `shopping_mall`, `market`, `souvenir`), add public endpoint to fetch nearby services for POI detail, and add a POI detail widget for nearby shopping.
2. Weather widget: implement place-based weather (API or server proxy) with caching.
3. Tests + docs: update `/docs/API.md` for new/changed endpoints.

## 5) Shared Changes Rules (Prevent Conflicts)
- Prisma schema + migrations: only one dev modifies per day (coordinate before edits).
- `/docs/API.md`: only one dev updates at a time; others submit sections to the owner.
- Global styles (`apps/web/src/styles/*`): Dev 4 owns; others avoid edits.

## 6) Milestones (Parallel)
1. Week 1: Data + API scaffolding (district filter, guide application, billing skeleton, weather/proxy).
2. Week 2: Frontend UI + admin screens + payment checkout.
3. Week 3: Integration, QA, fixes, docs updates, seeds.

## 7) Assumptions
- Weather API provider will be chosen (open-meteo or similar) and cached to reduce costs.
- Guide listings will be stored as `ListingType.GUIDE` unless a dedicated `Guide` model is preferred.

## 8) Definition of Done (per feature)
- API + frontend integrated end-to-end.
- Prisma migration + seed updates (if schema changed).
- `/docs/API.md` updated for new endpoints.
- Lint + tests pass (`apps/api` and `apps/web`).

## 9) Dev 6 Start Plan (Step-by-Step)
Goal: implement Nearby Shopping + Weather with minimal dependencies.

Step 1 — Read current implementation
- Review POI detail page UI and nearby services usage (frontend).
- Review `NearbyService` model in Prisma schema (backend).
- Confirm admin endpoints for nearby services exist (admin.service).

Step 2 — Define data types and scope
- Add shopping types to nearby services (e.g., `shopping_mall`, `market`, `souvenir`).
- Decide if shopping is a subtype of NearbyService or a separate list in POI JSON.
- Confirm weather provider (open-meteo recommended).

Step 3 — Backend groundwork
- Add public read endpoint: `GET /api/v1/pois/:id/nearby-services?type=shopping` (if not present).
- Add weather endpoint or server proxy (optional but preferred for key + caching).
- Update DTO validation and service-layer filters.

Step 4 — Seed data
- Add 3–5 nearby shopping entries to a few POIs in seed.
- Add example weather location mapping (lat/lng or city name).

Step 5 — Frontend UI
- Add “Nearby Shopping” section to POI detail page.
- Add weather widget (temperature, condition, last updated).
- Handle loading/empty/error states.

Step 6 — Integration
- Wire frontend to the new public endpoints.
- Ensure role-free access for tourists.

Step 7 — QA
- Verify POI with and without shopping data.
- Verify weather fallback when API fails.

Step 8 — Docs + Tests
- Update `/docs/API.md` with new endpoints.
- Add basic unit test for service filtering.

Notes
- Use DB/admin seed data only (no AI-invented facts).
- Avoid editing shared files unless you are the designated owner for that day.
