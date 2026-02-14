# Piyoway Tourist Guide (Galle MVP)

Monorepo scaffold for:
- `apps/web`: Next.js + TypeScript + Tailwind + DaisyUI + PWA-ready assets
- `apps/api`: NestJS + TypeScript + Prisma + PostgreSQL
- `infra`: Docker Compose + Nginx reverse proxy

## Repository Structure
- `apps/web`
- `apps/api`
- `infra`
- `docs`

## Quick Start (Local)
1. Install dependencies:
   - `npm install`
2. API setup:
   - `cd apps/api`
   - `cp .env.example .env`
   - `npx prisma migrate dev --name init`
   - `npx prisma db seed`
   - `npm run start:dev`
3. Web setup:
   - `cd apps/web`
   - `npm run dev`

## Required Commands
### API
- `cd apps/api`
- `npm run lint`
- `npm run test`
- `npm run build`
- `npx prisma migrate dev`
- `npx prisma db seed`

### Web
- `cd apps/web`
- `npm run lint`
- `npm run build`

## Notes
- API prefix is `/api/v1`.
- Response wrapper target:
  - success: `{ "success": true, "data": ... }`
  - error: `{ "success": false, "error": { "code", "message", "details?" } }`
