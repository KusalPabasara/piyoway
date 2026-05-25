# Piyoway Tourist Guide (Galle MVP)

Live product: [piyoway.com](https://piyoway.com)

## Contributors

Piyoway is a Gmora team project developed by [Pasidu-Mihiranga](https://github.com/Pasidu-Mihiranga),
[sasindu345](https://github.com/sasindu345), [KusalPabasara](https://github.com/KusalPabasara),
[Oxshadha](https://github.com/Oxshadha), [ThanojBuddhima](https://github.com/ThanojBuddhima), and
[Sapuni-Pathirana](https://github.com/Sapuni-Pathirana). The genuine commit history and authorship are retained.

All committed environment templates contain placeholders only; supply your own credentials for local development.

Monorepo scaffold for:
- `apps/web`: Next.js + TypeScript + Tailwind + DaisyUI + PWA-ready assets
- `apps/api`: NestJS + TypeScript + Prisma + PostgreSQL
- `infra`: Docker Compose + Nginx reverse proxy

## Repository Structure
- `apps/web`
- `apps/api`
- `infra`
- `docs`

## Monorepo Dev Shortcuts

From the repository root (or any subfolder), you can run:

```bash
npm run dev            # web dev server
npm run dev:api:local  # API with .env.local
npm run dev:api:supabase  # API with .env.supabase
```

## Environment Files

Real env files are ignored by git across the whole monorepo.
Only example files should be committed.

Use these templates when setting up a machine for the first time:

```bash
cp apps/api/.env.local.example apps/api/.env.local
cp apps/api/.env.supabase.example apps/api/.env.supabase
cp apps/web/.env.example apps/web/.env.local
```

Tracked example files:
- [apps/api/.env.local.example](/Users/oneionei/MyProjects/Piyoway/apps/api/.env.local.example)
- [apps/api/.env.supabase.example](/Users/oneionei/MyProjects/Piyoway/apps/api/.env.supabase.example)
- [apps/web/.env.example](/Users/oneionei/MyProjects/Piyoway/apps/web/.env.example)

Ignored real env files:
- `apps/api/.env.local`
- `apps/api/.env.supabase`
- `apps/web/.env.local`
- any other `.env` or `.env.*` file, except `*.example`

## New Member Setup

For a new machine, use this order:

### 1. Clone and install

```bash
git clone <repository>
cd Piyoway
npm install
```

### 2. Create env files

```bash
cp apps/api/.env.local.example apps/api/.env.local
cp apps/api/.env.supabase.example apps/api/.env.supabase
cp apps/web/.env.example apps/web/.env.local
```

### 3. Fill in required values

In `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

In the API env profile you plan to use, set at least:

```env
PORT=4000
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
JWT_SECRET=replace_me
JWT_REFRESH_SECRET=replace_me_too
```

Then choose one database profile below.

## Local Setup (Fastest Way via Docker)

You can run the entire frontend, backend, and database with a single Docker command.
You do not need Node.js or PostgreSQL installed on your machine for this method.

### 1. Run the entire stack
```bash
git clone <repository>
cd Piyoway/infra
docker-compose -f docker-compose.dev.yml up -d --build
```
- Web: `http://localhost` (Port 80 via Nginx)
- API: `http://localhost/api/v1` (Routed via Nginx)
- Database: `localhost:55434`

### 2. View the Database
Once the Docker containers are running, you can use Prisma Studio to view and edit your database records:
```bash
cd Piyoway/apps/api
npx prisma studio
```
This will open an interface at `http://localhost:5555`. 
Alternatively, connect your preferred SQL client to `localhost:55434` (`piyoway_db` / user `postgres` / pass `postgres`).

---

## After Pulling New Changes

When you pull updates from the repository, run these steps to stay in sync:

```bash
# 1. Install any new dependencies
cd Piyoway
npm install

# 2. Apply database migrations
cd apps/api
npx prisma migrate deploy

# 3. Re-seed the database (loads/updates POI data with Cloudinary images)
npx prisma db seed
```

Make sure your `apps/api/.env` has the Cloudinary variables (see env setup above).

---

## Local Setup (Manual via Node.js)

If you want to run the apps directly on your machine and choose between local PostgreSQL or Supabase, use the profile-based setup below.

### 1. Install dependencies
```bash
cd Piyoway
npm install
```

### 2. Configure environment files

Create the API and web env files from the committed templates:

```bash
cp apps/api/.env.local.example apps/api/.env.local
cp apps/api/.env.supabase.example apps/api/.env.supabase
cp apps/web/.env.example apps/web/.env.local
```

Set this in `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

Add your Cloudinary keys to the API profile you plan to use:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PORT=4000
FRONTEND_URL=http://localhost:3000
```

The API supports two environment profiles:

- [apps/api/.env.local](/Users/oneionei/MyProjects/Piyoway/apps/api/.env.local): local PostgreSQL
- [apps/api/.env.supabase](/Users/oneionei/MyProjects/Piyoway/apps/api/.env.supabase): Supabase PostgreSQL

You do not need to overwrite `.env` when switching databases. Use the profile-specific npm scripts in `apps/api`.

### 3. Choose your database

#### Option A: Local PostgreSQL

Start only the database container:

```bash
docker compose -f infra/docker-compose.dev.yml up -d db
```

Use these connection strings in `apps/api/.env.local`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:55434/piyoway_db?schema=public
DIRECT_URL=postgresql://postgres:postgres@localhost:55434/piyoway_db?schema=public
```

Generate Prisma client, apply migrations, and seed the local database:

```bash
cd apps/api
npm run prisma:generate:local
npm run prisma:migrate:local
npm run prisma:seed:local
```

Run the API with local PostgreSQL:

```bash
cd apps/api
npm run start:dev:local
```

Full local run flow for a new member:

```bash
cd Piyoway
npm install
cp apps/api/.env.local.example apps/api/.env.local
cp apps/web/.env.example apps/web/.env.local
docker compose -f infra/docker-compose.dev.yml up -d db
cd apps/api
npm run prisma:generate:local
npm run prisma:migrate:local
npm run prisma:seed:local
npm run start:dev:local
```

In another terminal:

```bash
cd Piyoway/apps/web
npm run dev
```

#### Option B: Supabase PostgreSQL

Use these rules in `apps/api/.env.supabase`:

- `DATABASE_URL` must be the Supabase pooled connection string
- `DIRECT_URL` must be the Supabase direct database connection string

Example format:

```env
DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=10&pool_timeout=20
DIRECT_URL=postgresql://postgres.<project-ref>:<password>@db.<project-ref>.supabase.co:5432/postgres
```

Do not point `DIRECT_URL` to `pooler.supabase.com`. Prisma needs a real direct connection there.

Generate Prisma client, apply migrations, and seed Supabase:

```bash
cd apps/api
npm run prisma:generate:supabase
npm run prisma:migrate:supabase
npm run prisma:seed:supabase
```

Run the API with Supabase:

```bash
cd apps/api
npm run start:dev:supabase
```

Full Supabase run flow for a new member:

```bash
cd Piyoway
npm install
cp apps/api/.env.supabase.example apps/api/.env.supabase
cp apps/web/.env.example apps/web/.env.local
cd apps/api
npm run prisma:generate:supabase
npm run prisma:migrate:supabase
npm run prisma:seed:supabase
npm run start:dev:supabase
```

In another terminal:

```bash
cd Piyoway/apps/web
npm run dev
```

### 4. Run the frontend
```bash
cd apps/web
npm run dev
```

App URLs:

- Web: `http://localhost:3000`
- API: `http://localhost:4000/api/v1`
- Swagger: `http://localhost:4000/api/docs`

### 5. Useful profile-based commands

Run Prisma commands against local PostgreSQL:

```bash
cd apps/api
npm run prisma:generate:local
npm run prisma:migrate:local
npm run prisma:seed:local
```

Run Prisma commands against Supabase:

```bash
cd apps/api
npm run prisma:generate:supabase
npm run prisma:migrate:supabase
npm run prisma:seed:supabase
```

Run any other command with a chosen env profile:

```bash
cd apps/api
npm run env:run:local -- prisma studio
npm run env:run:supabase -- prisma studio
```

### 6. After pulling new changes

Run these steps for whichever database profile you use:

```bash
cd apps/api
npm run prisma:generate:local
npm run prisma:migrate:local
npm run prisma:seed:local
```

For Supabase:

```bash
cd apps/api
npm run prisma:generate:supabase
npm run prisma:migrate:supabase
npm run prisma:seed:supabase
```

This keeps schema and seed data aligned with the latest repo state.

## Quick Start Summary

### Local PostgreSQL

```bash
cd Piyoway
npm install
cp apps/api/.env.local.example apps/api/.env.local
cp apps/web/.env.example apps/web/.env.local
docker compose -f infra/docker-compose.dev.yml up -d db
cd apps/api
npm run prisma:generate:local
npm run prisma:migrate:local
npm run prisma:seed:local
npm run start:dev:local
```

```bash
cd Piyoway/apps/web
npm run dev
```

### Supabase

```bash
cd Piyoway
npm install
cp apps/api/.env.supabase.example apps/api/.env.supabase
cp apps/web/.env.example apps/web/.env.local
cd apps/api
npm run prisma:generate:supabase
npm run prisma:migrate:supabase
npm run prisma:seed:supabase
npm run start:dev:supabase
```

```bash
cd Piyoway/apps/web
npm run dev
```

## Admin Access Setup

### Default Super Admin Account

After running the seed script, a SUPERADMIN account is automatically created. Check the seed script output for the generated admin credentials, or create your own admin user through the database.

For local testing, keep OTP verification enabled and set `ADMIN_OTP_TERMINAL_ONLY="true"` in `apps/api/.env.local`. The API will print the OTP code in the API terminal logs instead of sending email.

### User Roles

| Role | Description |
|------|-------------|
| TOURIST | Default role for new users. Can create itineraries and reviews. |
| MODERATOR | Can moderate reviews. |
| ADMIN | Access to admin dashboard. Can manage users (TOURIST/MODERATOR only). |
| SUPERADMIN | Full access. Can create/manage ADMIN users. |

### Creating Admin Users

Only SUPERADMIN can create new ADMIN accounts:

1. Login as SUPERADMIN
2. Go to `/admin/users`
3. Users can be promoted to ADMIN via the role dropdown

### Promoting Users Manually (Development)

```bash
cd Piyoway/apps/api
npx prisma studio
```

In `User` table:
1. Find the user
2. Change `role` to `ADMIN` or `SUPERADMIN`
3. Save and re-login

Notes:
- `/admin` routes require `ADMIN` or `SUPERADMIN` role
- Login sets the role cookie used by middleware

## Current Web Routes
- `/`
- `/login`
- `/register`
- `/pois`
- `/pois/[id]`
- `/listings`
- `/listings/[id]`
- `/itinerary` (currently skeleton UI)
- `/admin` (ADMIN or SUPERADMIN only)

## Required Commands

### API
```bash
cd apps/api
npm run lint
npm run test
npm run build
npx prisma migrate dev
npx prisma db seed
```

### Web
```bash
cd apps/web
npm run lint
npm run build
```

## Troubleshooting

### Prisma `P2028` on Supabase but not local PostgreSQL

If an endpoint works on local PostgreSQL but fails on Supabase with `P2028`, check these first:

- `DATABASE_URL` is allowed to use the Supabase pooler
- `DIRECT_URL` must use the direct host, usually `db.<project-ref>.supabase.co:5432`
- Inside Prisma interactive transactions, all queries must use the transaction client `tx`

Bad pattern:

```ts
await this.prisma.$transaction(async (tx) => {
  await this.prisma.tag.create({ data: { name: "Food" } });
  await tx.discoverContent.update({ ... });
});
```

Correct pattern:

```ts
await this.prisma.$transaction(async (tx) => {
  await tx.tag.create({ data: { name: "Food" } });
  await tx.discoverContent.update({ ... });
});
```

Why local can still appear to work:

- local PostgreSQL is usually a direct connection
- Supabase commonly uses pooled runtime connections
- pooled connections expose transaction-boundary mistakes more reliably

If you change env values, regenerate Prisma client and restart the API:

```bash
cd apps/api
npm run prisma:generate:supabase
npm run start:dev:supabase
```
- If `@nestjs/throttler` missing: run `npm install -w @piyoway/api @nestjs/throttler@5.2.0`
- If DB connection fails: verify Docker DB is running and `DATABASE_URL` uses port `55434`
- If `/admin` redirects to `/`: user is not `ADMIN` or cookie is stale; check user role in database and login again
- If image uploads fail: verify Cloudinary credentials in `.env` file

## Documentation Index
- API: `docs/API.md`
- SRS: `docs/SRS — Tourist Guide Assistant (Galle MVP) Piyoway.md`
- Frontend standards: `docs/frontend/Frontend Design Standards.md`
- Design system basics: `docs/frontend/Design System Basics.md`
- QA checklist: `docs/qa/QA Checklist.md`

## Notes
- API prefix is `/api/v1`.
- Response wrapper target:
  - success: `{ "success": true, "data": ... }`
  - error: `{ "success": false, "error": { "code", "message", "details?" } }`
