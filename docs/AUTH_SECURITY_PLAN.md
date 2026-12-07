# Implementation Plan: Security, Authentication & Access Control (Backend + Web Frontend)

## Goal Description

Implement production-grade **JWT Authentication**, **Session Refresh**, **Role-Based Access Control (RBAC)**, and **API Security Hardening** for the existing **User Management System** across `backend/` (Express + TypeScript + MongoDB/Mongoose + Zod) and `frontend/` (React + TypeScript + Vite + TanStack React Query + Axios).

> **Scope Boundary:** Per your instruction, **`mobile/` will not be modified in this phase**. Backend auth endpoints will be designed cleanly so `mobile/` can adopt them seamlessly in a future phase.

---

## User Review Required

> [!WARNING]
> **Breaking API Change: Protected `/api/v1/users` Endpoints**
> - Once implemented, all `/api/v1/users` routes will require a valid `Authorization: Bearer <accessToken>` header and appropriate role permissions (`admin`, `manager`, or self for `user`).
> - Unauthenticated requests will receive `401 Unauthorized`, and unauthorized role actions will receive `403 Forbidden`.
> - Existing Postman collections and backend tests in `backend/tests/users.test.ts` will be updated to authenticate before calling `/api/v1/users`.

> [!IMPORTANT]
> **Existing MongoDB Users & Initial Admin Bootstrap**
> - Users already stored in MongoDB (`alice@example.com`, etc.) do not have a `passwordHash` field. Login checks will safely reject passwordless legacy accounts with `401` rather than crashing, and an idempotent **`npm run seed:admin`** script will be added so you can create/reset an Admin account immediately.
> - Additionally, `CORS_ORIGIN` must reflect specific origin(s) with `credentials: true` (e.g., `http://localhost:5173`) so HTTP-only refresh cookies work cleanly in the browser.

> [!NOTE]
> **Backend Contract Extension for `POST /api/v1/users`**
> - Admin/Manager user creation (`POST /api/v1/users`) will accept an optional or required initial `password` field so newly created users can log in right away.

---

## Open Questions

1. **Self-Registration vs. Admin-Only Account Creation:** Should public users be able to sign up via a **Register** page (`POST /api/v1/auth/register`, always assigned `role: 'user'`), or should **only Admins/Managers** be allowed to create accounts (Login page only)?
2. **Refresh Token Transport on Web:** Do you prefer **HTTP-only Refresh Cookies** (`withCredentials: true`, more secure against XSS) with an in-memory Access Token, or **Bearer Access + Refresh tokens in `sessionStorage`/`localStorage`** (simpler CORS/Postman testing, easier to share 1:1 with mobile later)? *(Plan defaults to HTTP-only Cookie for Web + optional Bearer/body support so Mobile works cleanly later.)*
3. **Standard `user` Role Experience:** When a user with `role: 'user'` logs into the web app, should they land on a **My Profile** view (where they can view/update their own `name`, `phone`, and password) with admin Dashboard/Users directory hidden?

---

## Architecture Overview

```mermaid
sequenceDiagram
    participant U as Web Browser (React)
    participant A as Axios Interceptor
    participant API as Express API (/api/v1)
    participant DB as MongoDB

    U->>API: POST /auth/login { email, password }
    API->>DB: Verify User + bcryptjs passwordHash
    API->>DB: Store hashed RefreshToken (7d)
    API-->>U: 200 { accessToken (15m), user } + Set-Cookie: refreshToken (HttpOnly)

    U->>A: GET /users (Authorization: Bearer accessToken)
    A->>API: Request with Access Token
    alt Access Token Valid
        API-->>A: 200 Users List (RBAC filtered)
    else Access Token Expired (401)
        A->>API: POST /auth/refresh (withCredentials cookie)
        API->>DB: Verify & rotate RefreshToken
        API-->>A: 200 { new accessToken } + rotated cookie
        A->>API: Retry original GET /users (single-flight queue)
        API-->>U: 200 Users List
    end
```

### RBAC Permission Matrix

| Capability | `admin` | `manager` | `user` |
| :--- | :---: | :---: | :---: |
| View Dashboard Metrics (`/users` stats) | Yes | Yes | No (redirect/My Profile) |
| List All Users (`GET /users`) | Yes | Yes | No (`403`) |
| View Single User (`GET /users/:id`) | Any user | Any user | Self only (`id === me`) |
| Create User (`POST /users`) | Any role | `user` role only | No (`403`) |
| Update User (`PATCH` / `PUT /users/:id`) | Any user, any field | `user` role only (cannot change role) | Self only (`name`, `phone`, password) |
| Delete User (`DELETE /users/:id`) | Any user except self | No (`403`) | No (`403`) |

---

## Proposed Changes

### Component 1: Backend — Dependencies, Config & Hardening (`backend/`)

#### [MODIFY] `backend/package.json`
Add security & auth dependencies:
- `bcryptjs` + `@types/bcryptjs` (pure JS password hashing, zero Windows native build issues vs `argon2`)
- `jsonwebtoken` + `@types/jsonwebtoken`
- `cookie-parser` + `@types/cookie-parser`
- `express-rate-limit`

#### [MODIFY] `backend/src/config/env.ts`
Extend `envSchema` with JWT & security config:
```ts
JWT_ACCESS_SECRET: z.string().min(32).default('dev-access-secret-change-in-production-min-32-chars'),
JWT_REFRESH_SECRET: z.string().min(32).default('dev-refresh-secret-change-in-production-min-32-chars'),
JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
CORS_ORIGIN: z.string().trim().default('http://localhost:5173'),
COOKIE_SECURE: z.coerce.boolean().default(false),
```
Update `backend/.env` and `backend/.env.example` accordingly.

#### [NEW] `backend/src/middleware/requestId.ts`
Attach `X-Request-Id` (`crypto.randomUUID()`) to every incoming request and response header for correlation.

#### [NEW] `backend/src/middleware/rateLimiter.ts`
Configure `express-rate-limit`:
- `apiRateLimiter`: `150` requests per `15` minutes across `/api/v1`
- `authRateLimiter`: `15` requests per `15` minutes on `/api/v1/auth/login` and `/api/v1/auth/register` (returning standard `{ success: false, error: { code: 'RATE_LIMITED', message } }` envelope)

#### [NEW] `backend/src/middleware/sanitize.ts`
Recursively strip keys starting with `$` or containing `.` (and `__proto__`/`constructor`) from `req.body` and `req.query` safely without mutating read-only properties.

#### [MODIFY] `backend/src/errors/AppError.ts` & `backend/src/middleware/errorHandler.ts`
- Add `UnauthorizedError` (`401`, `'UNAUTHORIZED'`) and `ForbiddenError` (`403`, `'FORBIDDEN'`) to `AppError.ts`.
- Handle `JsonWebTokenError` / `TokenExpiredError` cleanly in `errorHandler.ts` as `401` (`TOKEN_INVALID` / `TOKEN_EXPIRED`).

#### [MODIFY] `backend/src/app.ts`
- Configure `cors({ origin: corsOrigins, credentials: true })` (if `CORS_ORIGIN=*`, reflect origin via `origin: true` so cookies work cleanly in local dev).
- Mount `cookieParser()`, `requestIdMiddleware`, `sanitizeMiddleware`, `apiRateLimiter`, and `app.use('/api/v1/auth', authRouter)`.

---

### Component 2: Backend — Auth Module & RBAC Middleware (`backend/`)

#### [NEW] `backend/src/modules/auth/refreshToken.model.ts`
Mongoose model storing hashed refresh tokens (`tokenHash`, `userId`, `expiresAt` with MongoDB TTL index, `revokedAt`, `userAgent`, `ipAddress`) to support rotation, logout revocation, and reuse detection.

#### [NEW] `backend/src/modules/auth/auth.schema.ts`
Zod schemas:
- `registerSchema`: `name`, `email`, `phone?`, `password` (min 8 chars, max 72, requires letter + number)
- `loginSchema`: `email`, `password`
- `changePasswordSchema`: `currentPassword`, `newPassword`

#### [NEW] `backend/src/modules/auth/auth.service.ts`
- `register(input)`: checks duplicate email, hashes password with `bcryptjs` (cost 12), creates user with `role: 'user'`, `status: 'active'`, issues access + refresh tokens.
- `login(input)`: finds user with `.select('+passwordHash')`, rejects missing `passwordHash` or inactive (`status === 'inactive'`) accounts cleanly, verifies password, issues access + rotating refresh token.
- `refresh(rawRefreshToken)`: verifies JWT refresh signature, hashes token and matches active `RefreshToken` record; if revoked/reused, revokes family and throws `401`; otherwise rotates token and returns new pair.
- `logout(rawRefreshToken)`: marks matching `RefreshToken` revoked.
- `getCurrentUser(userId)` & `changePassword(userId, input)`.

#### [NEW] `backend/src/modules/auth/auth.controller.ts` & `auth.routes.ts`
Routes under `/api/v1/auth`:
- `POST /register` (rate-limited, sets HTTP-only refresh cookie + returns `{ user, accessToken }`)
- `POST /login` (rate-limited, sets HTTP-only refresh cookie + returns `{ user, accessToken }`)
- `POST /refresh` (reads cookie `refreshToken` or optional body `refreshToken`, rotates cookie + returns `{ accessToken, user }`)
- `POST /logout` (revokes refresh token & clears cookie)
- `GET /me` (protected by `authenticate`)
- `PATCH /change-password` (protected by `authenticate`)

#### [NEW] `backend/src/middleware/auth.middleware.ts`
- `authenticate`: extracts `Bearer <token>`, verifies JWT access token, attaches `req.user = { id, email, role }`, checks user still exists & is `'active'`.
- `requireRole(...roles: UserRole[])`: checks `req.user.role` against allowed roles or throws `ForbiddenError`.
- `requireSelfOrRoles(...roles: UserRole[])`: allows access if `req.params.id === req.user.id` OR `roles.includes(req.user.role)`.

#### [NEW] `backend/src/scripts/seedAdmin.ts`
CLI script (`npm run seed:admin` in `backend/package.json`) reading `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (with safe dev defaults) to upsert an active `admin` user idempotently.

---

### Component 3: Backend — User Module RBAC Integration (`backend/`)

#### [MODIFY] `backend/src/modules/users/user.model.ts`
Add `passwordHash?: string` (`select: false`) and strip `passwordHash` in `toJSON` / `toObject` transforms as defense-in-depth.

#### [MODIFY] `backend/src/modules/users/user.schema.ts`
- Add optional `password` (min 8 chars) to `createUserSchema` (required when creating a login-capable user via UI; default/generated or required in UI form).
- Add `updateOwnProfileSchema` for `role: 'user'` self-updates (`name`, `phone` only — prevents self-promotion to `admin`).

#### [MODIFY] `backend/src/modules/users/user.routes.ts` & `user.service.ts`
- Protect all `/api/v1/users` routes with `authenticate`.
- Apply RBAC guards:
  - `GET /`: `requireRole('admin', 'manager')`
  - `POST /`: `requireRole('admin', 'manager')` (service enforces manager can only create `role: 'user'`)
  - `GET /:id`: `requireSelfOrRoles('admin', 'manager')`
  - `PATCH /:id` / `PUT /:id`: `requireSelfOrRoles('admin', 'manager')` (service enforces: manager cannot edit `admin`/`manager` or escalate roles; `user` can only update `name`/`phone` on self; admin cannot delete/demote last active admin)
  - `DELETE /:id`: `requireRole('admin')` (service blocks deleting own account `id === actor.id`)

---

### Component 4: Web Frontend — Auth State, Token Refresh & API Layer (`frontend/`)

#### [MODIFY] `frontend/src/api/endpoints.ts`
Add `API_ENDPOINTS.AUTH`:
- `LOGIN: '/auth/login'`
- `REGISTER: '/auth/register'`
- `REFRESH: '/auth/refresh'`
- `LOGOUT: '/auth/logout'`
- `ME: '/auth/me'`
- `CHANGE_PASSWORD: '/auth/change-password'`

#### [MODIFY] `frontend/src/api/axios.ts` & `frontend/src/api/error-handler.ts`
- Enable `withCredentials: true` on `apiClient` so HTTP-only refresh cookies travel automatically.
- Maintain in-memory `accessToken` store (`src/features/auth/lib/tokenStore.ts`) attached via Axios request interceptor (`Authorization: Bearer <token>`).
- Implement **single-flight 401 refresh queue** in Axios response interceptor:
  - On `401` (excluding `/auth/login`, `/auth/register`, `/auth/refresh`), share a single `refreshPromise` across concurrent failing requests, obtain a new `accessToken`, retry queued requests once, or clear auth state and redirect to `/login` on refresh failure.
- Add `'UNAUTHORIZED' | 'FORBIDDEN' | 'RATE_LIMITED'` to `NormalizedApiErrorKind` in `src/types/api.ts` and `error-handler.ts`.

#### [NEW] `frontend/src/features/auth/`
- `types/auth.types.ts` (`AuthUser`, `LoginPayload`, `RegisterPayload`, `AuthSessionResponse`, `ChangePasswordPayload`)
- `schemas/auth.schemas.ts` (`loginFormSchema`, `registerFormSchema`, `changePasswordFormSchema`)
- `api/auth.api.ts` (`login`, `register`, `refreshSession`, `logout`, `getMe`, `changePassword`)
- `context/AuthContext.tsx` (`AuthProvider` & `useAuth()`: bootstraps session on app mount via `POST /auth/refresh` + `GET /auth/me`, exposes `user`, `isAuthenticated`, `isInitializing`, `login`, `register`, `logout`, `hasRole(...)`)

---

### Component 5: Web Frontend — Auth Pages, Route Guards & RBAC UI (`frontend/`)

#### [NEW] `frontend/src/pages/LoginPage.tsx` & `frontend/src/pages/RegisterPage.tsx`
- Clean Linear/Vercel-inspired centered auth card matching existing light/dark theme tokens.
- React Hook Form + Zod validation, show/hide password toggle, inline server/rate-limit error banners, loading states, and redirect to intended route (`location.state.from`).

#### [NEW] `frontend/src/pages/ProfilePage.tsx`
- Dedicated **My Profile** & **Change Password** page (`/profile`) accessible to all authenticated roles (`admin`, `manager`, `user`).

#### [NEW] `frontend/src/components/auth/AuthGuard.tsx` & `RoleGuard.tsx`
- `AuthGuard`: shows clean full-page auth skeleton while bootstrapping session, redirects unauthenticated users to `/login`.
- `RoleGuard`: blocks `user` role from admin routes (`/`, `/users`) with clean access-denied UI or redirect to `/profile`.

#### [MODIFY] `frontend/src/routes/AppRouter.tsx` & `frontend/src/components/layout/`
- Public routes: `/login`, `/register` (redirect to `/` or `/profile` if already logged in).
- Protected routes inside `AuthGuard` + `DashboardLayout`:
  - `/` (`DashboardPage` — `admin`, `manager`)
  - `/users` (`UsersPage` — `admin`, `manager`)
  - `/users/:id` (`UserDetailPage` — `admin`, `manager`, or self)
  - `/profile` (`ProfilePage` — all authenticated roles)
  - `/settings` (`SettingsPage` — all authenticated roles)
- `Sidebar.tsx`: hide `Dashboard` and `Users` links for `role === 'user'`, add `My Profile` link, display signed-in user badge.
- `Topbar.tsx`: add signed-in user dropdown/pill with `name`, `role` badge, `My Profile` link, and **Sign Out** button.

#### [MODIFY] `frontend/src/features/users/components/`
- `CreateUserModal.tsx`: add required **Password** field (min 8 chars) with show/hide toggle; restrict `Role` options to `['user']` when current user is `manager`.
- `EditUserModal.tsx`: disable `role`/`status` controls when editing self or when `manager` edits non-`user` accounts; hide restricted options cleanly.
- `UserTable.tsx` & `UserDetailPage.tsx`: conditionally render **Edit** and **Delete** buttons according to RBAC permissions (`admin` can delete anyone except self; `manager` can edit `user` accounts only and cannot delete).

---

## Verification Plan

### Automated Tests
1. **Backend Typecheck, Build & Vitest Suite:**
   ```powershell
   Set-Location "d:\2_learning\user-management\backend"; npm.cmd run typecheck; npm.cmd run build; npm.cmd test
   ```
   - `tests/auth.test.ts` [NEW]: tests register, login, inactive-user block, legacy-user safe `401`, refresh rotation, reuse detection, logout revocation, `/me`, change-password, and rate-limit behavior.
   - `tests/users.test.ts` [MODIFY]: updates existing CRUD tests to verify `401` unauthenticated, `403` RBAC matrix (`user` vs `manager` vs `admin`), self-update rules, and self-delete prevention.
2. **Web Frontend Typecheck & Production Build:**
   ```powershell
   Set-Location "d:\2_learning\user-management\frontend"; npm.cmd run typecheck; npm.cmd run build
   ```

### Manual Verification (Browser QA against Live Backend + MongoDB)
1. Run `npm.cmd run seed:admin` in `backend/` and start `npm.cmd run dev` (port `5000`).
2. Start `frontend/` (`npm.cmd run dev` on port `5173`).
3. Verify in browser:
   - Unauthenticated visit to `/` or `/users` redirects cleanly to `/login`.
   - Register a new standard `user` → lands on `/profile`, can update own name/phone/password, cannot access `/users` (`403` blocked).
   - Sign out → sign in as seeded `admin` → lands on Dashboard, creates a `manager` and a `user` (with passwords), edits, searches, filters, and deletes `user` (cannot delete self).
   - Sign in as `manager` → can view directory and create/edit `user` accounts, cannot delete users or edit/create `admin`.
   - Reload page → silent `POST /auth/refresh` keeps session active seamlessly.
