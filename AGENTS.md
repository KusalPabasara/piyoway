# AGENTS.md — Tourist Guide Assistant (Galle MVP)

## 0) Role
You are Codex acting as a senior engineer implementing an architected system.
Always follow the requirements in /docs. If anything conflicts, ask for clarification in comments before implementing.

## 1) Product scope
### MVP (Galle only)
- Web + PWA (mobile responsive)
- Auth (email/password), Profile preferences
- Browse content: POIs, Tips, Foods, Events (Galle)
- Itinerary generation (rules/scoring engine) + explanation
- Save itinerary
- Listings (Hotels/Guides/Rentals) informational only (no booking/payment)
- Reviews + report review
- Admin CRUD + publish/unpublish + moderate reviews

### Explicit non-goals for MVP
- No payments
- No booking workflow
- No real-time public transport ticketing APIs
- No “facts invented by AI”: all factual content must come from DB seed/admin entries
- No multi-region beyond Galle in MVP (but architecture must support it)

## 2) Tech stack
- Frontend: Next.js + TypeScript + Tailwind + PWA
- Backend: NestJS + TypeScript
- DB: PostgreSQL + Prisma
- Deploy: Docker Compose + Nginx reverse proxy on VPS

## 3) Repo layout (monorepo)
- apps/web (Next.js)
- apps/api (NestJS)
- infra/ (docker-compose, nginx)

## 4) API conventions
- Global prefix: /api/v1
- JSON wrapper:
  success: true => { success: true, data: ... }
  error => { success: false, error: { code, message, details? } }
- Auth: JWT access + refresh tokens
- RBAC: TOURIST, ADMIN, MODERATOR
- DTO validation required on all endpoints

## 5) Database & data rules
- Prisma migrations required for schema changes
- Seed minimal Galle content for dev (region, categories, tags, 5–10 POIs, tips)
- Reviews are polymorphic (targetType + targetId) — validate target existence in service layer

## 6) Code quality rules
- Controllers: HTTP only
- Services: business logic
- PrismaService: DB access only
- No giant files; keep modules cohesive
- Add basic unit tests for itinerary scoring and one controller/service
- Run lint + tests before finalizing changes

## 7) Commands (must keep working)
### API
- cd apps/api
- npm run lint
- npm run test
- npm run build
- npx prisma migrate dev
- npx prisma db seed

### Web
- cd apps/web
- npm run lint
- npm run build

## 8) Definition of Done for any task
- Implementation matches /docs requirements
- Builds successfully
- Lint + tests pass
- New endpoints documented in /docs/API.md (if changed)
- If DB changed: migration added + seed updated