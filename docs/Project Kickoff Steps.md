# Project Kickoff Steps (Initiation Guide)

## Day 0: Alignment
1. Freeze MVP scope to Galle-only and confirm non-goals.
2. Confirm roles for 8 members using `docs/Project Initiation Plan — Galle MVP to Commercial.md`.
3. Confirm architecture guardrails from `AGENTS.md` and SRS.

## Day 1: Environment Bootstrap
1. Clone repository and run `npm install` at root.
2. Configure API environment:
   - copy `apps/api/.env.example` to `apps/api/.env`
3. Start local PostgreSQL (Docker or local service).
4. Run in `apps/api`:
   - `npx prisma migrate dev --name init`
   - `npx prisma db seed`
5. Start services:
   - API: `cd apps/api && npm run start:dev`
   - Web: `cd apps/web && npm run dev`

## Day 2: Baseline Quality Gates
1. Run lint/build/test:
   - Root: `npm run lint && npm run test && npm run build`
2. Validate API baseline:
   - `GET /api/v1/health`
3. Validate web baseline:
   - Home page renders with `sltour` theme.

## Week 1 Delivery Targets
1. Auth skeleton (register/login/refresh/logout contracts).
2. Region + POI read endpoints.
3. Seed at least 5-10 POIs and core tips for Galle.
4. Minimal itinerary endpoint using scoring engine.

## Team Work Plan (First Sprint)
- Senior A:
  - auth module, RBAC guards, response/error standards.
- Senior B:
  - itinerary module and initial scoring selectors.
- Medium C:
  - responsive web shell, content list/detail pages.
- Medium D:
  - admin shell and moderation skeleton.
- Junior E/F/G/H:
  - content template fill, QA cases, docs verification, seed data checks.

## Definition of Done for Sprint 1
1. Core scaffold compiles in local development.
2. API and web lint/build commands pass.
3. Prisma migration + seed reproducible from clean setup.
4. Basic demo flow works:
   - open app
   - hit health endpoint
   - view seeded Galle content pages
