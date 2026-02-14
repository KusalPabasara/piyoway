# QA Checklist (Day 1 Baseline)

## Setup
- Install dependencies from clean clone.
- Start database and run Prisma migration + seed.
- Start API and Web without errors.

## API Baseline
- `GET /api/v1/health` returns success wrapper.
- Validation errors use standard error wrapper.
- Swagger page opens at `/api/docs`.

## Web Baseline
- Home page loads in mobile and desktop viewport.
- Theme renders with `sltour` tokens.
- Admin page route exists and non-admin users are redirected.

## CI Baseline
- Web lint passes.
- Web build passes.
- API lint/test/build passes.
- Prisma generate step passes in CI.

## Regression Smoke
- No runtime errors in browser console for main pages.
- No TypeScript build errors.
- No broken imports after route additions.
