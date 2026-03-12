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

If you prefer to run the development servers directly on your machine without Docker for the apps:

### 1. Install dependencies
```bash
cd Piyoway
npm install
```

### 2. Start only the development database (Docker)
```bash
cd Piyoway
docker compose -f infra/docker-compose.dev.yml up -d db
```

### 3. Configure environment files
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Set these values in your environment files:
- `apps/api/.env`
  - `DATABASE_URL=postgresql://postgres:postgres@localhost:55434/piyoway_db?schema=public`
  - `PORT=4000`
  - `CLOUDINARY_CLOUD_NAME=your_cloud_name`
  - `CLOUDINARY_API_KEY=your_api_key`
  - `CLOUDINARY_API_SECRET=your_api_secret`
- `apps/web/.env.local`
  - `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1`

> **Note:** Cloudinary credentials are required for image upload functionality. Create a free account at [cloudinary.com](https://cloudinary.com) and get your credentials from the dashboard.

### 4. Run migrations and seed
```bash
cd Piyoway/apps/api
npx prisma migrate deploy
npx prisma db seed
```

> **Important:** Always run `migrate deploy` then `db seed` after pulling new changes. The seed populates 27 POIs with Cloudinary-hosted images across 4 categories (Heritage, Beach, Nature, Experience).

### 5. Run backend
```bash
cd Piyoway/apps/api
npm run start:dev
```
- API: `http://localhost:4000/api/v1`
- Swagger: `http://localhost:4000/api/docs`

### 6. Run frontend
```bash
cd Piyoway/apps/web
npm run dev
```
- Web: `http://localhost:3000`

## Admin Access Setup

### Default Super Admin Account

After running the seed script, a SUPERADMIN account is automatically created. Check the seed script output for the generated admin credentials, or create your own admin user through the database.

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
