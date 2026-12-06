# Full-Stack User Management System

A production-structured, full-stack User Management platform featuring an **Express + TypeScript + MongoDB** REST API (`backend/`), a **React + Vite + Tailwind CSS** web admin dashboard (`frontend/`), and a **React Native + Expo** mobile admin application (`mobile/`).

---

## Table of Contents

- [Features](#features)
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
- **Layered Architecture:** Clean separation of configuration, middleware, error handling, validation schemas, services, controllers, and routes.
- **Full User CRUD:** Create, retrieve all (paginated/filtered/sorted), retrieve by ID, partial update (`PATCH`), full update (`PUT`), and delete users.
- **Validation & Safety:** Strict Zod request validation (`body`, `params`, `query`), MongoDB ObjectId checks, duplicate email conflict protection (`409 Conflict`), Helmet security headers, CORS, and centralized error formatting.
- **Health Telemetry:** Root `GET /health` endpoint reporting service uptime and live MongoDB connection state.

### Web Frontend (`frontend/`)
- **SaaS Admin Dashboard:** Overview metrics (`Total Users`, `Active Users`, `Inactive Users`, `Admin Users`) computed from live backend queries, recently created users list, and quick actions.
- **User Directory:** Debounced search (400ms with request cancellation), role & status filters, server-side column sorting, and server-side pagination with URL query synchronization.
- **Complete CRUD Flows:** React Hook Form + Zod validated modals for creating and editing users (`PATCH` diffing), detailed user profile modal and `/users/:id` page, and accessible delete confirmation dialogs.
- **Resilience & UX:** Light/dark theme toggle, live backend & MongoDB health indicator, network offline/online detection, slow-request notices, skeleton loaders, toast notifications, and an error boundary.

### Mobile App (`mobile/`)
- **Mobile-First Dashboard:** 2×2 Bento summary cards, pull-to-refresh, quick user creation, recently created users feed, and live API/MongoDB health badge.
- **Users Directory & Controls:** 400ms debounced search with `AbortSignal` cancellation, role chips, filter/sort/page-size bottom sheet, server-side pagination controls, and floating create action button.
- **Native-Feeling CRUD & Details:** Dedicated `/users/[id]` details screen with clipboard copy, keyboard-safe bottom-sheet Create/Edit forms (React Hook Form + Zod + `PATCH` diffing), and delete confirmation sheet with cache/page reconciliation.
- **Physical Device Ready:** Automatic Expo Go LAN IP resolution for `localhost` URLs, in-app Server URL override in Settings, Light/Dark/System theme persistence, NetInfo offline detection, AppState focus refetch, haptic feedback, and Error Boundary recovery.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Web Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, TanStack React Query, Axios, React Hook Form, Zod, `@hookform/resolvers`, Lucide React, Sonner |
| **Mobile App** | React Native 0.88, Expo SDK 58, Expo Router, TypeScript, TanStack React Query, Axios, React Hook Form, Zod, `@hookform/resolvers`, Lucide React Native, Reanimated, NetInfo, AsyncStorage, Haptics |
| **Backend** | Node.js, Express 4, TypeScript, Mongoose 8, Zod, Helmet, CORS, Morgan, dotenv |
| **Testing & Tooling** | Vitest, Supertest, Jest, `jest-expo`, React Native Testing Library, `tsx`, `tsc`, ESLint |
| **Database** | MongoDB |

---

## Project Structure

```text
user-management/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment validation & MongoDB connection lifecycle
│   │   ├── errors/          # Operational HTTP error classes
│   │   ├── middleware/      # Zod validation, 404 handler, centralized error handler
│   │   ├── modules/users/   # Mongoose model, Zod schemas, service, controller, routes
│   │   ├── utils/           # Async wrapper & standardized API response helpers
│   │   ├── app.ts           # Express application setup
│   │   └── server.ts        # Server bootstrap & graceful shutdown
│   ├── tests/               # Vitest + Supertest API & unit tests
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance, endpoints, error normalization
│   │   ├── components/      # Shared UI primitives, layout shell, common feedback states
│   │   ├── features/users/  # Users API, Zod schemas, React Query hooks, CRUD components
│   │   ├── hooks/           # Reusable hooks (useDebounce, useNetworkStatus)
│   │   ├── layouts/         # Responsive DashboardLayout
│   │   ├── pages/           # Dashboard, Users, UserDetail, Settings, NotFound
│   │   ├── routes/          # React Router configuration
│   │   └── lib/             # QueryClient & utility helpers
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── mobile/
│   ├── src/
│   │   ├── api/             # Axios instance, Expo LAN IP resolver, error normalization
│   │   ├── app/             # Expo Router screens ((tabs)/index, users, settings & users/[id])
│   │   ├── components/      # UI primitives, bottom sheets, toast, theme, layout & error boundary
│   │   ├── features/users/  # Users API, Zod schemas, React Query hooks, UserCard, Form & Filter sheets
│   │   ├── hooks/           # useDebounce & NetInfo/AppState lifecycle hooks
│   │   ├── lib/             # QueryClient & AsyncStorage helpers
│   │   ├── theme/           # Light/dark design tokens
│   │   └── types/           # Normalized API & pagination types
│   ├── __tests__/           # Jest + React Native Testing Library tests
│   ├── .env.example
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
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
CORS_ORIGIN=*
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

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```
The API server runs at `http://localhost:5000` (health check at `http://localhost:5000/health`).

### 2. Start the Web Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The web dashboard runs at `http://localhost:5173`.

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

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` *(root)* | Service & MongoDB connection health check |
| `POST` | `/api/v1/users` | Create a new user |
| `GET` | `/api/v1/users` | List users (`page`, `limit`, `search`, `role`, `status`, `sortBy`, `sortOrder`) |
| `GET` | `/api/v1/users/:id` | Get single user by MongoDB ObjectId |
| `PATCH` | `/api/v1/users/:id` | Partially update user fields |
| `PUT` | `/api/v1/users/:id` | Full update of user fields |
| `DELETE` | `/api/v1/users/:id` | Delete a user by ID |

### User Fields
- `name`: `string` (required, 2–100 chars)
- `email`: `string` (required, unique, valid email)
- `phone`: `string` (optional, 7–20 valid phone chars)
- `role`: `'admin' | 'manager' | 'user'` (default `'user'`)
- `status`: `'active' | 'inactive'` (default `'active'`)

---

## Scripts & Verification

### Backend (`backend/`)
- `npm run dev` — Start development server with hot reload (`tsx watch`)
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
