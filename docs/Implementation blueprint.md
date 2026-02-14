## **Implementation Blueprint (Next.js \+ NestJS \+ Prisma \+ Docker on VPS)**

This is a **practical “do it like a senior team” blueprint**: folder structure, module skeletons, key code patterns, migrations, and production deployment setup (Docker compose \+ Nginx). You can follow this step-by-step.

---

# **1\) Repo structure (monorepo recommended)**

Use a single repo so CI/CD is easier.

tourist-guide/  
  apps/  
    web/                 \# Next.js (PWA)  
    api/                 \# NestJS  
  packages/  
    shared/              \# shared types (optional)  
  infra/  
    nginx/  
      nginx.conf  
    docker-compose.prod.yml  
    docker-compose.dev.yml  
  .github/workflows/  
    ci.yml  
    deploy.yml  
  README.md

**Why monorepo**: One pipeline, shared types, consistent versioning, easier deploy.

---

# **2\) NestJS API structure (enterprise clean)**

Inside apps/api/src:

src/  
  main.ts  
  app.module.ts

  common/  
    filters/            \# HttpException filter  
    guards/             \# JwtAuthGuard, RolesGuard  
    decorators/         \# @Roles(), @User()  
    interceptors/       \# logging, response wrapper  
    pipes/              \# ValidationPipe config  
    utils/              \# helpers

  prisma/  
    prisma.module.ts  
    prisma.service.ts

  modules/  
    auth/  
      auth.module.ts  
      auth.controller.ts  
      auth.service.ts  
      dto/  
      strategies/  
    users/  
      users.module.ts  
      users.controller.ts  
      users.service.ts  
      dto/  
    content/  
      content.module.ts  
      regions.controller.ts  
      pois.controller.ts  
      content.service.ts  
      dto/  
    itinerary/  
      itinerary.module.ts  
      itinerary.controller.ts  
      itinerary.service.ts  
      engine/            \# scoring rules  
      dto/  
    reviews/  
      reviews.module.ts  
      reviews.controller.ts  
      reviews.service.ts  
      dto/  
    admin/  
      admin.module.ts  
      pois.admin.controller.ts  
      reviews.admin.controller.ts  
      admin.service.ts  
      dto/  
    health/  
      health.controller.ts

**Rule**: Controllers do HTTP only; Services do business logic; PrismaService does DB.

---

# **3\) Prisma setup \+ migration strategy (safe for team)**

### **Commands**

From apps/api:

* npx prisma migrate dev \--name init  
* npx prisma generate  
* Production: npx prisma migrate deploy

### **Strategy**

* **Only 1–2 people** (strong devs) should create migrations to avoid conflicts.  
* Everyone else pulls and runs prisma migrate dev.

### **Seed data (Galle MVP)**

Create prisma/seed.ts to seed:

* Region: galle  
* Categories: heritage, beach, food…  
* Tags: sunset, family-friendly…  
* Some POIs and tips

---

# **4\) Key NestJS patterns you must use**

## **4.1 Global ValidationPipe (mandatory)**

In main.ts:

* whitelist true  
* transform true  
* forbidNonWhitelisted true

Why: stops bad inputs and prevents security issues.

## **4.2 Response wrapper interceptor (optional but professional)**

So all APIs return:

{ "success": true, "data": ... }

## **4.3 Central error filter**

Catches exceptions and returns consistent error format.

## **4.4 RBAC Guards**

* JwtAuthGuard on user endpoints  
* RolesGuard on /admin/\*

---

# **5\) Example: Content (POI) module — practical skeleton**

## **5.1 DTO (create or filter)**

Example filter DTO (list POIs):

* regionSlug required  
* category optional  
* tags optional array  
* page/limit validated

**Validation rules**:

* limit max 50  
* tags max 10

## **5.2 Controller endpoints**

* GET /regions/:slug/pois  
* GET /pois/:id

Controller:

* parse query params into DTO  
* call ContentService.listPois(...)

## **5.3 Service logic**

listPois should:

* verify region exists  
* build Prisma query:  
  * region filter  
  * category filter  
  * tag filter using join table POITag  
  * status \= PUBLISHED  
* return paginated items \+ total

**Performance**:

* list returns summary fields only (title, shortDesc, tags, priceLevel)  
* details returns full description \+ warnings \+ equipment \+ review summary

---

# **6\) Example: Itinerary engine (rules \+ scoring) — MVP-ready design**

## **6.1 Input DTO**

* regionSlug  
* daysCount (1..14)  
* travelStyle, budgetRange  
* interests\[\] (max 12\)  
* constraints\[\] (max 12\)

## **6.2 Engine folder (clean separation)**

modules/itinerary/engine/

* scoring.ts (score POI)  
* selector.ts (pick POIs per day/time block)  
* explain.ts (generate explanation string)

### **Scoring idea (simple but effective)**

Score \= weighted sum:

* interestMatch (+)  
* budgetFit (+)  
* avoidConstraints (-)  
* diversity bonus (+) (don’t pick 3 beaches same day)  
* durationFit (+) (avoid too long plans)

### **Output**

Return:

* days\[\] with MORNING/AFTERNOON/EVENING items  
* explanation

## **6.3 Save itinerary**

When saving, store:

* preferencesSnapshot JSON  
* itineraryItems with poiId, notes, dayNumber, timeBlock

This makes debugging and future ML easier.

---

# **7\) Next.js Web/PWA implementation blueprint**

## **7.1 Frontend folder structure (apps/web)**

src/  
  app/  
    (public)/  
      page.tsx  
      galle/  
      pois/  
      listings/  
      tips/  
      itinerary/  
    (auth)/  
      login/  
      register/  
    admin/  
      pois/  
      reviews/  
  components/  
  lib/  
    api-client.ts  
    auth.ts  
  hooks/

## **7.2 API client (typed)**

Make api-client.ts with:

* base URL  
* token injection  
* error normalization

## **7.3 PWA caching (practical)**

Cache:

* /galle/\*  
* /pois/\*  
* /tips/\*  
* saved itinerary page  
  Don’t cache admin routes.

---

# **8\) Docker setup (dev \+ prod)**

## **8.1 Dev docker-compose (local)**

Services:

* postgres  
* api (hot reload)  
* web (hot reload)

## **8.2 Prod docker-compose (VPS)**

Services:

* nginx  
* web  
* api  
* postgres

**Rule**: Postgres must have volume for persistence.

---

# **9\) Nginx configuration (production)**

Routes:

* / → Next.js  
* /api/ → NestJS  
* add gzip  
* add security headers  
* limit request size for uploads

TLS:

* Let’s Encrypt certbot (or Caddy if you prefer simpler)

---

# **10\) CI/CD (GitHub Actions) practical**

### **ci.yml**

* install deps  
* lint  
* test  
* build

### **deploy.yml**

* on push to main:  
  * SSH into VPS  
  * pull repo OR pull built images  
  * docker compose up \-d  
  * run prisma migrate deploy

**Best practice**:

* Use GitHub Secrets for SSH key and server IP.  
* Never store .env in repo.

---

# **11\) Practical delivery checklist (MVP)**

### **Week 1: foundation**

* Repo structure \+ CI  
* Prisma schema \+ migrate  
* Auth \+ Profile  
* Region/POI endpoints

### **Week 2: content UI \+ admin**

* POI pages \+ filters  
* Admin CRUD \+ publish workflow

### **Week 3: itinerary \+ listings**

* Generate itinerary \+ save  
* Listings pages

### **Week 4: reviews \+ deploy**

* Reviews \+ report \+ moderation  
* VPS deploy \+ smoke tests

---

