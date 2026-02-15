# Auth and Environment Setup (Day 2)

## API Environment Variables
File: `apps/api/.env`

Required:
- `DATABASE_URL`
- `PORT`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_EXPIRES_IN` (example: `15m`)
- `JWT_REFRESH_EXPIRES_IN` (example: `7d`)

## Web Environment Variables
File: `apps/web/.env.local`

Required:
- `NEXT_PUBLIC_API_BASE_URL` (example: `http://localhost:4000/api/v1`)

## Auth Flow
1. Register/login returns:
   - `user`
   - `accessToken`
   - `refreshToken`
2. Access token is used for protected endpoints.
3. Refresh token is rotated through `/auth/refresh`.
4. Refresh tokens are stored hashed in DB (`RefreshToken` table).

## Local Run Order
1. `cd apps/api && npx prisma migrate dev`
2. `cd apps/api && npx prisma db seed`
3. `cd apps/api && npm run start:dev`
4. `cd apps/web && npm run dev`
