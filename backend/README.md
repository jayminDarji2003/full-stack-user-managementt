# User Management Backend

RESTful API for managing users built with **Node.js**, **Express**, **TypeScript**, **MongoDB (Mongoose)**, and **Zod**.

## Architecture

```text
src/
├── config/          # Validated env config and MongoDB connection lifecycle
├── errors/          # Typed operational HTTP error classes
├── middleware/      # Request validation, 404 handler, centralized error handler
├── modules/
│   └── users/       # User model, Zod schemas, service, controller, routes
├── utils/           # Async error wrapper and standardized JSON response helpers
├── app.ts           # Express app setup
└── server.ts        # Server startup and graceful shutdown
```

## Setup

1. Copy `.env.example` to `.env` and verify values:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/user_management
   CORS_ORIGIN=*
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run in development mode:
   ```bash
   npm run dev
   ```
4. Build and run in production:
   ```bash
   npm run build
   npm start
   ```
5. Typecheck and run tests:
   ```bash
   npm run typecheck
   npm test
   ```

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health & DB status check |
| `POST` | `/api/v1/users` | Create a new user |
| `GET` | `/api/v1/users` | Get all users (supports `page`, `limit`, `search`, `role`, `status`, `sortBy`, `sortOrder`) |
| `GET` | `/api/v1/users/:id` | Get a single user by ID |
| `PATCH` | `/api/v1/users/:id` | Partially update a user |
| `PUT` | `/api/v1/users/:id` | Replace/update a user |
| `DELETE` | `/api/v1/users/:id` | Delete a user |
