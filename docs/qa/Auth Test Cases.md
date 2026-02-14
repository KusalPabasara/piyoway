# Auth Test Cases (Day 2)

## API: Register
- Valid email/password returns 200 and tokens.
- Duplicate email returns conflict error wrapper.
- Invalid email format returns validation error.
- Password shorter than 8 chars returns validation error.

## API: Login
- Valid credentials return 200 and tokens.
- Unknown email returns unauthorized.
- Wrong password returns unauthorized.

## API: Refresh
- Valid refresh token returns new access and refresh tokens.
- Expired/invalid token returns unauthorized.
- Reused revoked token returns unauthorized.

## API: RBAC Skeleton
- `GET /api/v1/admin/ping` with non-admin role token is forbidden.
- `GET /api/v1/admin/ping` with admin role token is success.

## Web: Login/Register UI
- Form validation blocks empty submit.
- Successful login stores tokens in local storage.
- Error message is shown on failed login/register.
