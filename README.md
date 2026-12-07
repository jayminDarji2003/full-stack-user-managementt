# Full-Stack User Management System

A production-structured, full-stack User Management platform featuring an **Express + TypeScript + MongoDB** REST API (`backend/`) with **JWT Authentication & RBAC**, a **React + Vite + Tailwind CSS** web admin dashboard (`frontend/`), and a **React Native + Expo** mobile admin application (`mobile/`).

---

## Table of Contents

- [Features](#features)
- [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Scripts & Verification](#scripts--verification)

---

## Features

### Backend (`backend/`)
- **JWT Authentication & Rotating Refresh Sessions:** Password hashing with `bcryptjs`, short-lived Bearer access tokens (`15m`), HTTP-only rotating refresh cookies (`7d`) stored as SHA-256 hashes in MongoDB (`RefreshToken`) with reuse detection and revocation.
- **Role-Based Access Control (RBAC):** Express middleware (`authenticate`, `requireRole`, `requireSelfOrRoles`) and service-level authorization enforcing `admin`, `manager`, and `user` permissions.
- **API Security Hardening:** Helmet security headers, credentialed CORS, `express-rate-limit` (stricter limits on `/auth/login` and `/auth/register`), `X-Request-Id` correlation headers, and recursive `$`/dotted-key/prototype-pollution sanitization.
- **Full User CRUD:** Create, retrieve all (paginated/filtered/sorted), retrieve by ID, partial update (`PATCH`), full update (`PUT`), and delete users.
- **Health Telemetry:** Root `GET /health` endpoint reporting service uptime and live MongoDB connection state.

### Web Frontend (`frontend/`)
- **Authentication & Session Continuity:** Login (`/login`), public Registration (`/register`), My Profile & Change Password (`/profile`), in-memory access token store, and single-flight Axios `401` refresh interceptor.
- **Route & UI Guards:** `AuthGuard`, `GuestOnlyGuard`, and `RoleGuard` protecting admin routes; role-aware `Sidebar`, `Topbar` sign-out menu, and RBAC-scoped Edit/Delete/Create controls.
- **SaaS Admin Dashboard:** Overview metrics (`Total Users`, `Active Users`, `Inactive Users`, `Admin Users`) computed from live backend queries, recently created users list, and quick actions.
- **User Directory & CRUD:** Debounced search (400ms with request cancellation), role & status filters, server-side column sorting, server-side pagination, React Hook Form + Zod modals, and resilience states.

### Mobile App (`mobile/`)
> *Note: Mobile app integration for JWT Auth & RBAC is planned as the next step.*
- **Mobile-First Dashboard:** 2×2 Bento summary cards, pull-to-refresh, quick user creation, recently created users feed, and live API/MongoDB health badge.
- **Users Directory & Controls:** 400ms debounced search with `AbortSignal` cancellation, role chips, filter/sort/page-size bottom sheet, server-side pagination controls, and floating create action button.
- **Native-Feeling CRUD & Details:** Dedicated `/users/[id]` details screen with clipboard copy, keyboard-safe bottom-sheet Create/Edit forms, and delete confirmation sheet.
- **Physical Device Ready:** Automatic Expo Go LAN IP resolution for `localhost` URLs, Server URL override in Settings, Light/Dark/System theme persistence, NetInfo offline detection, and haptic feedback.

---

## Role-Based Access Control (RBAC)

| Capability | `admin` | `manager` | `user` |
| :--- | :---: | :---: | :---: |
| Web Landing Route | `/` (Dashboard) | `/` (Dashboard) | `/profile` (My Profile) |
| List All Users (`GET /api/v1/users`) | Yes | Yes | No (`403`) |
| View Single User (`GET /api/v1/users/:id`) | Any user | Any user | Self only |
| Create User (`POST /api/v1/users`) | Any role | `user` role only | No (`403`) |
| Update User (`PATCH`/`PUT /api/v1/users/:id`) | Any user (cannot demote/deactivate self) | `user` role accounts + self profile | Self only (`name`, `phone`) |
| Delete User (`DELETE /api/v1/users/:id`) | Any user except self | No (`403`) | No (`403`) |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Web Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, TanStack React Query, Axios, React Hook Form, Zod, `@hookform/resolvers`, Lucide React, Sonner |
| **Mobile App** | React Native 0.88, Expo SDK 58, Expo Router, TypeScript, TanStack React Query, Axios, React Hook Form, Zod, `@hookform/resolvers`, Lucide React Native, Reanimated, NetInfo, AsyncStorage, Haptics |
| **Backend** | Node.js, Express 4, TypeScript, Mongoose 8, Zod, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `express-rate-limit`, Helmet, CORS, Morgan, dotenv |
| **Testing & Tooling** | Vitest, Supertest, Jest, `jest-expo`, React Native Testing Library, `tsx`, `tsc`, ESLint |
| **Database** | MongoDB |

---

## Project Structure

```text
user-management/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment validation & MongoDB connection lifecycle
│   │   ├── errors/          # Operational HTTP error classes (400, 401, 403, 404, 409)
│   │   ├── middleware/      # Auth/RBAC, rate limiting, sanitize, requestId, Zod validation, error handler
│   │   ├── modules/
│   │   │   ├── auth/        # Register, login, refresh rotation, logout, /me, change-password
│   │   │   └── users/       # Mongoose model, Zod schemas, RBAC service, controller, routes
│   │   ├── scripts/         # seedAdmin CLI script
│   │   ├── types/           # Express Request augmentation
│   │   ├── utils/           # Async wrapper & standardized API response helpers
│   │   ├── app.ts           # Express application setup
│   │   └── server.ts        # Server bootstrap & graceful shutdown
│   ├── tests/               # Vitest + Supertest auth, RBAC & CRUD tests
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance (withCredentials + 401 refresh queue), endpoints, error normalization
│   │   ├── components/      # Auth/Role guards, UI primitives, layout shell, feedback states
│   │   ├── features/
│   │   │   ├── auth/        # AuthContext, tokenStore, auth API & Zod schemas
│   │   │   └── users/       # Users API, RBAC permissions, Zod schemas, React Query hooks, CRUD modals
│   │   ├── hooks/           # Reusable hooks (useDebounce, useNetworkStatus)
│   │   ├── layouts/         # Responsive DashboardLayout
│   │   ├── pages/           # Login, Register, Dashboard, Users, UserDetail, Profile, Settings, NotFound
│   │   ├── routes/          # React Router configuration with AuthGuard & RoleGuard
│   │   └── lib/             # QueryClient, shared validation & utility helpers
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── mobile/
│   ├── src/                 # Expo Router mobile app (Dashboard, Users, User Detail, Settings)
│   ├── __tests__/           # Jest + React Native Testing Library tests
│   ├── .env.example
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
├── docs/                    # Roadmap & implementation plans
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** `v18+` (tested on `v26.13.1`)
- **npm** `v9+`
- **MongoDB** running locally (`mongodb://localhost:27017`) or an accessible MongoDB connection URI
- **Expo Go** app installed on Android or iOS (for testing the mobile app on a physical device)

---

## Environment Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/user_management
CORS_ORIGIN=http://localhost:5173
JWT_ACCESS_SECRET=replace-with-secure-32-plus-char-access-secret
JWT_REFRESH_SECRET=replace-with-secure-32-plus-char-refresh-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
COOKIE_SECURE=false
SEED_ADMIN_NAME=System Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe123!
```

### Web Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

### Mobile App (`mobile/.env`)
Copy `mobile/.env.example` to `mobile/.env`:

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
```

> **Mobile Networking Note:** When running in **Expo Go** on a physical device, `localhost` is automatically rewritten to your PC's Expo LAN IP. You can also set a custom URL inside the app under **Settings → Server URL Override**.

---

## Getting Started

### 1. Start the Backend & Seed Initial Admin
```bash
cd backend
npm install
npm run seed:admin
npm run dev
```
The API server runs at `http://localhost:5000` (health check at `http://localhost:5000/health`). Use the `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `backend/.env` to sign in as an Admin.

### 2. Start the Web Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The web dashboard runs at `http://localhost:5173` (redirects to `/login` when unauthenticated, or `/register` for self-signup).

### 3. Start the Mobile App (Expo Go)
Open a third terminal (ensure your phone and PC are on the **same Wi-Fi**):
```bash
cd mobile
npm install
npx expo start
```
Scan the QR code with **Expo Go** (Android) or the Camera app (iOS).

> **Windows PowerShell Note:** If PowerShell execution policy blocks `npm` or `npx`, use `npm.cmd` and `npx.cmd` (e.g., `npm.cmd run dev`, `npx.cmd expo start`).

---

## API Reference

Base URL: `http://localhost:5000/api/v1`

### Health & Authentication

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/health` *(root)* | Public | Service & MongoDB connection health check |
| `POST` | `/api/v1/auth/register` | Public | Register a new `user` account + set refresh cookie |
| `POST` | `/api/v1/auth/login` | Public | Sign in + receive access token & HTTP-only refresh cookie |
| `POST` | `/api/v1/auth/refresh` | Cookie / Body | Rotate refresh token & issue new access token |
| `POST` | `/api/v1/auth/logout` | Cookie / Body | Revoke refresh token & clear refresh cookie |
| `GET` | `/api/v1/auth/me` | Bearer | Get currently authenticated user profile |
| `PATCH` | `/api/v1/auth/change-password` | Bearer | Update password & revoke active refresh sessions |

### Users (Protected by JWT + RBAC)

| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/users` | `admin`, `manager` (`user` only) | Create a new user |
| `GET` | `/api/v1/users` | `admin`, `manager` | List users (`page`, `limit`, `search`, `role`, `status`, `sortBy`, `sortOrder`) |
| `GET` | `/api/v1/users/:id` | `admin`, `manager`, or self | Get single user by MongoDB ObjectId |
| `PATCH` | `/api/v1/users/:id` | `admin`, `manager`, or self | Partially update user fields (RBAC-enforced) |
| `PUT` | `/api/v1/users/:id` | `admin`, `manager`, or self | Replace user fields (RBAC-enforced) |
| `DELETE` | `/api/v1/users/:id` | `admin` (not self) | Delete a user by ID |

### User Fields
- `name`: `string` (required, 2–100 chars)
- `email`: `string` (required, unique, valid email)
- `phone`: `string` (optional, 7–20 valid phone chars)
- `password`: `string` (min 8 chars, requires letter + number; stored hashed as `passwordHash` with `select: false`)
- `role`: `'admin' | 'manager' | 'user'` (default `'user'`)
- `status`: `'active' | 'inactive'` (default `'active'`)

---

## Scripts & Verification

### Backend (`backend/`)
- `npm run dev` — Start development server with hot reload (`tsx watch`)
- `npm run seed:admin` — Seed or reset the initial Admin user from `.env`
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled production server (`node dist/server.js`)
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run Vitest + Supertest suite

### Web Frontend (`frontend/`)
- `npm run dev` — Start Vite development server
- `npm run build` — Type-check and build production bundle to `dist/`
- `npm run typecheck` — Run TypeScript type checking across app and Vite configs
- `npm run preview` — Preview production build locally

### Mobile App (`mobile/`)
- `npm start` — Start Expo dev server (`expo start`)
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run Jest + React Native Testing Library tests
- `npm run lint` — Run Expo ESLint checks
