# Future Features & Enhancement Roadmap

This document outlines high-value features that fit naturally into the existing **User Management System** architecture (`backend/` Express + MongoDB + Zod, `frontend/` React + Vite + TanStack Query, and `mobile/` Expo + React Native).

Each recommendation builds directly on your current domain model (`name`, `email`, `phone`, `role`: `admin | manager | user`, `status`: `active | inactive`) and API structure (`/api/v1/users`, `/health`).

---

## 1. Security, Authentication & Access Control (High Priority)

### 1.1 Authentication & Session Management
- **Backend (`backend/`):**
  - Add `passwordHash` (using `argon2` or `bcryptjs`) to `UserModel` (`select: false` so it is never leaked in queries).
  - Add `/api/v1/auth` module: `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, and `GET /me`.
  - Issue short-lived JWT access tokens + HTTP-only / rotating refresh tokens.
- **Web (`frontend/`):** Login screen, protected routes (`AuthGuard`), automatic Axios 401 token refresh interceptor, and signed-in user profile menu in `Topbar`.
- **Mobile (`mobile/`):** Store tokens securely in **`expo-secure-store`** (not `AsyncStorage`), add Login screen outside `(tabs)`, and handle expired sessions gracefully.

### 1.2 Role-Based Access Control (RBAC)
- Enforce your existing `role` enum (`admin`, `manager`, `user`) via Express middleware (`requireRole('admin', 'manager')`):
  - **Admin:** Full CRUD, role assignment, delete users, view audit logs.
  - **Manager:** View directory, create/edit `user` accounts, cannot delete admins.
  - **User:** View/edit own profile only.
- Hide or disable restricted actions cleanly in Web (`UserTable`, `UserDetailPage`) and Mobile (`UserCard`, `[id].tsx`).

### 1.3 API Hardening
- Add `express-rate-limit` on `/api/v1` (stricter limits on auth endpoints).
- Add MongoDB query sanitization and request ID correlation headers (`X-Request-Id`) for tracing errors across Web/Mobile/Backend.

---

## 2. Core User Management & Backend Efficiency

### 2.1 Dedicated Aggregate Stats Endpoint (`GET /api/v1/users/stats`)
- **Current state:** Both `frontend/` and `mobile/` currently run 4 parallel `GET /users?limit=1` calls to compute `Total`, `Active`, `Inactive`, and `Admin` counts.
- **Upgrade:** Add `GET /api/v1/users/stats` using a single MongoDB `$facet` aggregation pipeline to return totals by `status`, `role`, and signups over the last 7/30 days in **one round-trip**.

### 2.2 Soft Delete & Trash Recovery
- Add `deletedAt?: Date | null` and `deletedBy?: ObjectId` to `UserModel`.
- `DELETE /api/v1/users/:id` marks `deletedAt` instead of permanently removing the document; add `GET /api/v1/users/trash`, `POST /api/v1/users/:id/restore`, and `DELETE /api/v1/users/:id/permanent`.
- Prevents accidental data loss and adds a **Trash / Deleted Users** filter tab on Web and Mobile.

### 2.3 Bulk Operations
- **Backend:** `PATCH /api/v1/users/bulk-status` (activate/deactivate selected IDs), `PATCH /api/v1/users/bulk-role`, and `DELETE /api/v1/users/bulk`.
- **Web & Mobile:** Multi-select checkboxes on `UserTable` (Web) and long-press multi-select mode on `UsersScreen` (Mobile) with a floating action bar.

### 2.4 CSV / JSON Export & Bulk Import
- **Export:** Download filtered users as `.csv` on Web (`Blob` download) and share/export via **`expo-file-system` + `expo-sharing`** on Mobile.
- **Import:** Upload a CSV file on Web (`POST /api/v1/users/import`) validated row-by-row with your existing `createUserSchema`, returning a summary of created vs skipped/invalid rows.

### 2.5 Profile Avatars
- Add optional `avatarUrl` to `UserModel`.
- Support image upload via S3/Cloudinary signed URLs (or local static storage in dev), with drag-and-drop upload on Web and **`expo-image-picker`** (camera/gallery) on Mobile.

---

## 3. Observability, Audit & Real-Time Features

### 3.1 Audit Logs & Change History
- Create an `AuditLog` MongoDB collection (`actorId`, `targetUserId`, `action`: `CREATE | UPDATE | DELETE`, `changes` diff, `ipAddress`, `timestamp`).
- Display an **Activity Timeline** tab inside `UserDetailPage` (Web) and `users/[id]` (Mobile) showing who changed a user's role or status and when.

### 3.2 User Invitations & Email Workflows
- Integrate Nodemailer or Resend so creating a user can optionally send an **Account Invitation** or **Welcome Email**, plus **Forgot / Reset Password** flows once authentication is added.

### 3.3 Real-Time Sync (WebSockets / SSE)
- Add Socket.io or Server-Sent Events (SSE) on the Express server (`server.ts` already captures the `http.Server` instance!).
- Whenever any admin creates, updates, or deletes a user, emit an event so React Query invalidates `userKeys.lists()` and `userKeys.stats()` automatically across open Web and Mobile sessions.

---

## 4. Web & Mobile Experience Upgrades

### 4.1 Web Dashboard Enhancements (`frontend/`)
- **Analytics Charts:** Add a 7-day / 30-day user growth and role-distribution chart on `DashboardPage` using the new `/stats` endpoint.
- **Command Palette (`Ctrl+K` / `Cmd+K`):** Quick jump to Dashboard, Users, Settings, Create User, or search any user directly from anywhere in the app.
- **Saved Filter Views:** Quick-access tabs such as *All Users*, *Active Admins*, *Inactive Accounts*.

### 4.2 Mobile App Enhancements (`mobile/`)
- **Biometric App Lock:** Optional Face ID / Touch ID / Fingerprint lock on app resume using **`expo-local-authentication`**.
- **Swipe Actions on `UserCard`:** Swipe left to reveal quick **Edit** / **Delete** or **Toggle Active/Inactive** actions using `react-native-gesture-handler`.
- **Infinite Scroll Option:** Support `useInfiniteQuery` in `UsersScreen` so mobile users can seamlessly scroll through pages while keeping server-side pagination.
- **Offline Mutation Queue:** Queue status/profile edits made while offline (`NetInfo`) and auto-sync when Wi-Fi returns.
- **Push Notifications:** Alert admins via **`expo-notifications`** when critical events occur (e.g., new admin created or user deleted).

---

## 5. DevOps, Documentation & Production Readiness

### 5.1 OpenAPI / Swagger API Docs
- Generate interactive Swagger docs (`/api/docs`) directly from your existing backend Zod schemas (`@asteasolutions/zod-to-openapi` + `swagger-ui-express`) so API docs stay 100% in sync with validation rules.

### 5.2 Containerization (`Dockerfile` + `docker-compose.yml`)
- Package `backend/`, `frontend/` (Nginx serving Vite build), and `mongo:7` in a root `docker-compose.yml` for one-command local or cloud deployment.

### 5.3 CI/CD Pipeline (GitHub Actions)
- Add `.github/workflows/ci.yml` to run on every push/PR to `main`:
  - `backend/`: `npm run typecheck`, `npm run build`, `npm test`
  - `frontend/`: `npm run typecheck`, `npm run build`
  - `mobile/`: `npm run typecheck`, `npm test`, `npm run lint`

---

## Suggested Implementation Order

1. **Quick Wins (1–2 days):** `GET /api/v1/users/stats`, Swagger/OpenAPI docs, GitHub Actions CI, and CSV Export.
2. **Core Security (3–4 days):** JWT Authentication + RBAC (`admin`, `manager`, `user`) + `expo-secure-store` on Mobile.
3. **Data Safety & Collaboration (3–5 days):** Soft Delete & Restore, Audit Logs, Bulk Actions, and Real-Time Sync.
4. **Native Mobile Polish (2–3 days):** Swipeable `UserCard` actions, Biometric Lock, and `useInfiniteQuery`.
