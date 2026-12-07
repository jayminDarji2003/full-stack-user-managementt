# User Management Backend

RESTful API for managing users with **JWT Authentication**, **Role-Based Access Control (RBAC)**, and **API Security Hardening**, built with **Node.js**, **Express**, **TypeScript**, **MongoDB (Mongoose)**, and **Zod**.

## Architecture

```text
src/
├── config/          # Validated env config (MongoDB, JWT, CORS, Seed Admin) and DB lifecycle
├── errors/          # Typed operational HTTP error classes (400, 401, 403, 404, 409)
├── middleware/      # Auth/RBAC, rate limiting, sanitize, requestId, Zod validation, 404 & error handlers
├── modules/
│   ├── auth/        # Register, login, refresh token rotation, logout, /me, change-password
│   └── users/       # User model, Zod schemas, RBAC service, controller, routes
├── scripts/         # seedAdmin CLI script
├── types/           # Express Request augmentation
├── utils/           # Async error wrapper and standardized JSON response helpers
├── app.ts           # Express app setup
└── server.ts        # Server startup and graceful shutdown
```

## Setup

1. Copy `.env.example` to `.env` and configure values (`MONGODB_URI`, `CORS_ORIGIN`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `SEED_ADMIN_*`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the initial Admin account:
   ```bash
   npm run seed:admin
   ```
4. Run in development mode:
   ```bash
   npm run dev
   ```
5. Build and run in production:
   ```bash
   npm run build
   npm start
   ```
6. Typecheck and run tests:
   ```bash
   npm run typecheck
   npm test
   ```

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` *(root)* | Public | Health & DB status check |
| `POST` | `/api/v1/auth/register` | Public | Register a new `user` account |
| `POST` | `/api/v1/auth/login` | Public | Sign in and receive access token + refresh cookie |
| `POST` | `/api/v1/auth/refresh` | Refresh Cookie / Body | Rotate refresh token and issue new access token |
| `POST` | `/api/v1/auth/logout` | Refresh Cookie / Body | Revoke refresh session and clear cookie |
| `GET` | `/api/v1/auth/me` | Authenticated | Get signed-in user profile |
| `PATCH` | `/api/v1/auth/change-password` | Authenticated | Change password and revoke active sessions |
| `POST` | `/api/v1/users` | `admin`, `manager` (`user` only) | Create a new user |
| `GET` | `/api/v1/users` | `admin`, `manager` | Get all users (`page`, `limit`, `search`, `role`, `status`, `sortBy`, `sortOrder`) |
| `GET` | `/api/v1/users/:id` | `admin`, `manager`, or self | Get a single user by ID |
| `PATCH` | `/api/v1/users/:id` | `admin`, `manager`, or self | Partially update a user |
| `PUT` | `/api/v1/users/:id` | `admin`, `manager`, or self | Replace/update a user |
| `DELETE` | `/api/v1/users/:id` | `admin` (not self) | Delete a user |
