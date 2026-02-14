# Project Initiation Plan — Galle MVP to Commercial

## 1. Objective and Scope
- Build a production-quality prototype for Galle first (Web + PWA), validate with client, then scale to full Sri Lanka and native iOS/Android.
- Keep MVP constraints strict: no booking, no payments, no invented factual AI content, informational listings only.
- Use modular monolith architecture to move fast now and evolve to services later without rewrite.

## 2. Current Repository Status
- Existing repo contains core requirement docs only:
  - SRS
  - Use cases
  - API spec
  - DB draft
  - Implementation blueprint
- Missing for execution:
  - Monorepo scaffolding (`apps/web`, `apps/api`, `infra`)
  - Delivery plan and milestone ownership
  - Architecture decision records (performance/reliability/security)
  - Team-level workload breakdown by skill level

## 3. Delivery Strategy (Phase-wise)

### Phase 0: Foundation and Governance (3-5 days)
- Finalize baseline docs and acceptance criteria.
- Freeze MVP scope and define out-of-scope list explicitly.
- Set coding standards, branch strategy, PR checklist, Definition of Done.
- Set environments: local/dev/staging/prod and secrets handling.

Exit criteria:
- Approved execution documents.
- Repo scaffold and CI baseline ready.

### Phase 1: Core Platform Setup (4-6 days)
- Create monorepo structure:
  - `apps/web` (Next.js + TypeScript + Tailwind + PWA)
  - `apps/api` (NestJS + Prisma)
  - `infra` (docker compose + nginx)
- Implement global API conventions:
  - `/api/v1`
  - response wrapper
  - centralized error format
  - DTO validation pipeline
- Set PostgreSQL + Prisma schema + initial migration + seed (Galle content).

Exit criteria:
- `web` and `api` build locally.
- Database migration and seed work end-to-end.
- CI lint/build pipelines green.

### Phase 2: MVP Feature Implementation (2-3 weeks)
- Auth + profile preferences.
- Content browsing (POIs, tips, foods, events, listings).
- Itinerary generation (rules/scoring engine) + explanation text.
- Save itinerary.
- Reviews + report review.
- Admin CRUD + publish/unpublish + moderation.

Exit criteria:
- All MVP functional requirements FR-01 to FR-73 implemented.
- Unit tests for itinerary scoring and one controller/service complete.

### Phase 3: Hardening + Demo Release (4-6 days)
- Security hardening: rate limit auth, token handling, RBAC test pass.
- Performance pass: DB indexing, list endpoint pagination, cache headers.
- DevOps hardening: backups, health checks, logs, staging-to-prod deploy runbook.
- Client demo data quality review (content accuracy pass).

Exit criteria:
- VPS deployment stable with HTTPS.
- Demo-ready with acceptance checklist signed.

### Phase 4: Commercialization Track (post-MVP)
- Multi-region expansion model.
- Provider onboarding and booking workflow.
- Payment integration.
- Native mobile apps (React Native/Flutter or separate native stack).
- AI enrichment: retrieval-grounded explanations, personalization refinement.

## 4. Team Workload Distribution (8 Members)

## Team Composition
- Senior/High-capacity: 2 members
- Medium-capacity: 2 members
- Low-capacity/junior: 4 members

## Role Allocation
- Member A (Senior): Technical Architect + Backend Lead
  - Own architecture, API standards, Prisma schema governance, security baseline.
- Member B (Senior): Full-stack/Platform Lead
  - Own itinerary engine, cross-cutting backend modules, CI/CD and production readiness.
- Member C (Medium): Frontend Lead
  - Own Next.js app shell, responsive pages, PWA behavior.
- Member D (Medium): Admin + QA Automation Lead
  - Own admin flows, moderation UX, test scenarios, regression suites.
- Member E (Junior): Content Operations
  - Collect and normalize POI/tips/foods/events/listings data (structured template).
- Member F (Junior): API Testing + Documentation
  - Postman collections, endpoint verification, API docs updates.
- Member G (Junior): UI QA + Accessibility
  - Mobile responsiveness, browser compatibility, accessibility checks.
- Member H (Junior): DevOps Support + Data QA
  - Seed validation, deployment checklist execution, backup/restore drill support.

## Effort Split (Prototype)
- Seniors: 45-50% of total effort
- Medium: 30-35% of total effort
- Juniors: 20-25% of total effort

Reasoning:
- Early architecture and backend correctness have high leverage and high risk.
- Juniors focus on structured, testable, lower-risk tasks with clear checklists.

## 5. SRS-to-Work Package Mapping (Prototype)

- FR-01 to FR-04 (Auth/Profile/Saved trips)
  - Owner: Member A
  - Support: Member C, Member F
- FR-10 to FR-33 (Pre-arrival + content + transport guidance)
  - Owner: Member B
  - Support: Members E, G
- FR-40 to FR-43 (Itinerary generation)
  - Owner: Member B
  - Support: Members C, D
- FR-50 to FR-51 (Listings)
  - Owner: Member C
  - Support: Members E, F
- FR-60 to FR-63 (Reviews/report/moderation)
  - Owner: Member D
  - Support: Members A, G
- FR-70 to FR-73 (Admin CRUD/publish)
  - Owner: Member D
  - Support: Members A, H
- NFR Security/Performance/Availability
  - Owner: Members A and B
  - Support: Member H

## 6. Architecture Principles (Enterprise-ready for MVP)

- Domain-first modular monolith: clear module boundaries, no giant services.
- API contract stability: wrapper + error schema + versioned prefix.
- Data governance first: factual tourism content only from curated DB entries.
- Observability by default: request logs, health checks, deployment runbook.
- Backward-compatible evolution: design models for multi-region and booking expansion.

## 7. CAP-Theory-Aligned Decisions (Practical)

- Core transactional modules (Auth, Reviews, Admin writes):
  - Choose CP behavior under partition risk (favor consistency over availability for writes).
  - Use DB constraints and transactions to avoid inconsistent user/account/review states.
- Content browsing and itinerary reads:
  - Favor AP-like behavior at edge/cache layer with graceful degradation.
  - If partial outage happens, serve cached published content with stale indicators.
- Why this is correct for your use case:
  - Wrong authentication/review moderation state is high risk.
  - Slight staleness in browsing content is acceptable for user experience.

## 8. Quality Gates per Milestone

- Gate 1 (Foundation): build/lint passing in CI.
- Gate 2 (Feature complete): test pass for itinerary engine + controller/service tests.
- Gate 3 (Demo ready): security checklist, migration/seed reproducibility, VPS smoke tests.
- Gate 4 (Commercial prep): scalability review and ADR updates.

## 9. Immediate Next Steps (Initiation)

1. Create monorepo scaffold and baseline configs.
2. Implement minimal vertical slice:
   - register/login
   - list regions
   - list Galle POIs
   - generate simple itinerary
3. Add migration + seed with 5-10 POIs and tips.
4. Set up Docker Compose + Nginx for VPS staging.
5. Freeze client demo script and acceptance checklist.

## 10. Documents to Generate Next (One-by-one)

1. Product Requirements Document (PRD) with measurable KPIs.
2. Architecture Decision Records (ADRs): auth, DB, caching, deployment.
3. Detailed System Design (HLD + LLD module interfaces).
4. Test Strategy (unit/integration/e2e, data QA, UAT plan).
5. DevOps Runbook (build, deploy, rollback, backup/restore, incident steps).
6. Security and Compliance Checklist (OWASP-aligned for MVP).
7. Client Demo/UAT Script with acceptance test matrix.
