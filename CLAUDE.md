# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Piyoway is a tourist guide web application focused on the Galle region (Galle MVP). It is a monorepo with two apps:
- `apps/web` — Next.js 14 + TypeScript + Tailwind CSS + DaisyUI frontend
- `apps/api` — NestJS + TypeScript + Prisma + PostgreSQL backend
- `infra/` — Docker Compose + Nginx reverse proxy

## Commands

### Root (from `/Piyoway`)
```bash
npm install        # Install all workspace dependencies
npm run lint       # Lint both apps
npm run test       # Run API tests
npm run format     # Prettier formatting
```

### API (from `apps/api`)
```bash
npm run start:dev:local      # Run API with local PostgreSQL (port 4000)
npm run start:dev:supabase   # Run API with Supabase
npm run build                # Production build
npm run lint                 # ESLint
npm run test                 # Jest (all tests)
npm run test:watch           # Jest watch mode
```

Single test file:
```bash
cd apps/api && npx jest path/to/file.spec.ts
```

### Web (from `apps/web`)
```bash
npm run dev    # Dev server on port 3000
npm run build  # Production build
npm run lint   # ESLint
```

### Database (from `apps/api`)
```bash
# Local PostgreSQL
npm run prisma:generate:local
npm run prisma:migrate:local
npm run prisma:seed:local

# Supabase
npm run prisma:generate:supabase
npm run prisma:migrate:supabase
npm run prisma:seed:supabase

# Run arbitrary command with env profile
npm run env:run:local -- prisma studio
npm run env:run:supabase -- prisma studio
```

## Environment Setup

The API uses **profile-based env files** — no `.env` file is used; instead, scripts load `.env.local` or `.env.supabase` via `scripts/with-env.mjs`.

Copy templates on first setup:
```bash
cp apps/api/.env.local.example apps/api/.env.local
cp apps/api/.env.supabase.example apps/api/.env.supabase
cp apps/web/.env.example apps/web/.env.local
```

Minimum required values in the chosen API profile:
```env
DATABASE_URL=...
DIRECT_URL=...
PORT=4000
FRONTEND_URL=http://localhost:3000
JWT_ACCESS_SECRET=<32+ chars>
JWT_REFRESH_SECRET=<32+ chars>
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

Local DB connection string (Docker):
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:55434/piyoway_db?schema=public
DIRECT_URL=postgresql://postgres:postgres@localhost:55434/piyoway_db?schema=public
```

## Architecture

### API Module Structure

The API follows NestJS module conventions. Feature modules live in `apps/api/src/modules/`:
- `auth/` — JWT + Google/Facebook OAuth (Passport.js)
- `users/` — User CRUD, role management
- `content/` — POIs, regions, categories, tags, events, food, phrases
- `listings/` — Hotels, guides, rentals
- `itinerary/` — Trip planning
- `discover/` — AI-powered recommendations (Gemini + Groq)
- `chat/` — Chat functionality
- `reviews/` — Community reviews and moderation
- `guides/` — Guide applications and management
- `admin/` — Admin dashboard, user management
- `weather/` — WeatherAPI integration
- `metrics/` — Analytics
- `health/` — Health check endpoint

Shared utilities (guards, decorators, interceptors, filters) live in `apps/api/src/common/`.

### API Response Shape

All API responses must follow this wrapper format:
- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "error": { "code", "message", "details?" } }`

API prefix: `/api/v1`. Swagger docs at `http://localhost:4000/api/docs`.

### Frontend Structure

`apps/web/src/`:
- `app/` — Next.js App Router pages and layouts
- `components/` — Reusable React components
- `services/` — API client functions (call `apps/api`)
- `store/` — Zustand global state
- `hooks/` — Custom React hooks
- `context/` — React context providers
- `types/` — Shared TypeScript types
- `lib/` — Utility functions

### Database

Prisma schema at `apps/api/prisma/schema.prisma` (~28 models). Key model groups:
- **Users**: `User`, `Profile`, `OAuthAccount`, `RefreshToken`
- **Roles**: `TOURIST`, `MODERATOR`, `ADMIN`, `SUPERADMIN`
- **Content**: `POI`, `Region`, `Category`, `Tag`, `DiscoverItem`, `DiscoverContent`
- **Travel**: `Itinerary`, `ItineraryItem`, `Listing`
- **Community**: `Review`, `ReviewReport`

### Prisma + Supabase Transaction Rule

Inside `prisma.$transaction(async (tx) => { ... })`, **always use `tx`** for every query — never mix `this.prisma` and `tx`. Mixing causes `P2028` errors on Supabase pooled connections (though local PostgreSQL may silently succeed).

## Infrastructure

Start only the database container for manual development:
```bash
docker compose -f infra/docker-compose.dev.yml up -d db
```

Run the full stack via Docker (no Node.js required):
```bash
cd infra && docker-compose -f docker-compose.dev.yml up -d --build
# Web: http://localhost, API: http://localhost/api/v1, DB: localhost:55434
```

## User Roles

| Role | Capabilities |
|------|-------------|
| TOURIST | Default; creates itineraries and reviews |
| MODERATOR | Moderates reviews |
| ADMIN | Admin dashboard; manages TOURIST/MODERATOR users |
| SUPERADMIN | Full access; can create ADMIN accounts |

After seeding, a SUPERADMIN account is auto-created (see seed script output). `/admin` routes require `ADMIN` or `SUPERADMIN` — enforced by Next.js middleware via role cookie.

## Documentation

- `docs/API.md` — API endpoint reference
- `docs/SRS — Tourist Guide Assistant (Galle MVP) Piyoway.md` — Requirements
- `docs/frontend/Frontend Design Standards.md` — UI/UX standards
- `docs/qa/QA Checklist.md` — QA procedures
