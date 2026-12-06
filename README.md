# Full-Stack User Management System

A production-structured, full-stack User Management Admin Dashboard built with **React, TypeScript, Vite, Tailwind CSS, TanStack React Query** on the frontend and **Node.js, Express, TypeScript, MongoDB (Mongoose), and Zod** on the backend.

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

### Frontend (`frontend/`)
- **SaaS Admin Dashboard:** Overview metrics (`Total Users`, `Active Users`, `Inactive Users`, `Admin Users`) computed from live backend queries, recently created users list, and quick actions.
- **User Directory:** Debounced search (400ms with request cancellation), role & status filters, server-side column sorting, and server-side pagination with URL query synchronization.
- **Complete CRUD Flows:** React Hook Form + Zod validated modals for creating and editing users (`PATCH` diffing), detailed user profile modal and `/users/:id` page, and accessible delete confirmation dialogs.
- **Resilience & UX:** Light/dark theme toggle, live backend & MongoDB health indicator, network offline/online detection, slow-request notices, skeleton loaders, toast notifications, and an error boundary.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, TanStack React Query, Axios, React Hook Form, Zod, `@hookform/resolvers`, Lucide React, Sonner |
| **Backend** | Node.js, Express 4, TypeScript, Mongoose 8, Zod, Helmet, CORS, Morgan, dotenv |
| **Testing & Tooling** | Vitest, Supertest, `tsx`, `tsc` |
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
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** `v18+` (tested on `v26.13.1`)
- **npm** `v9+`
- **MongoDB** running locally (`mongodb://localhost:27017`) or an accessible MongoDB connection URI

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

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

---

## Getting Started

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```
The API server runs at `http://localhost:5000` (health check at `http://localhost:5000/health`).

### 2. Start the Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend dashboard runs at `http://localhost:5173`.

> **Windows PowerShell Note:** If PowerShell execution policy blocks `npm`, use `npm.cmd` (e.g., `npm.cmd run dev`).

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

### Frontend (`frontend/`)
- `npm run dev` — Start Vite development server
- `npm run build` — Type-check and build production bundle to `dist/`
- `npm run typecheck` — Run TypeScript type checking across app and Vite configs
- `npm run preview` — Preview production build locally
