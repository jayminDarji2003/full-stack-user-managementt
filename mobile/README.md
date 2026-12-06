# User Management Mobile App (Expo + React Native)

Production-structured mobile client for the User Management REST API built with **Expo SDK 58**, **React Native**, **TypeScript**, **Expo Router**, **TanStack React Query**, **Axios**, **React Hook Form**, and **Zod**.

## Features

- **Dashboard:** Live user metrics (`Total Users`, `Active`, `Inactive`, `Admins`), recently created users, pull-to-refresh, and quick user creation.
- **Users Directory:** 400ms debounced search (with `AbortSignal` cancellation), role & status filters, server-side sorting, page-size selector, pagination controls, and floating create action.
- **User Details & CRUD:** Dedicated `/users/[id]` screen, copyable User ID, Zod-validated Create/Edit bottom sheets (`PATCH` diffing & 409 conflict field mapping), and delete confirmation with cache/pagination reconciliation.
- **Mobile Resilience:** Light/Dark/System theme persistence, NetInfo offline detection, AppState focus refetch, backend & MongoDB health badge, slow-network notices, and an Error Boundary.

## Testing on Your Physical Phone (Expo Go)

1. Ensure MongoDB (`localhost:27017`) and `backend/` (`npm.cmd run dev` on port `5000`) are running on your PC.
2. Connect your phone and PC to the **same Wi-Fi network**.
3. Start Expo from `d:\2_learning\user-management\mobile`:
   ```powershell
   npx.cmd expo start
   ```
4. Scan the QR code with **Expo Go** (Android) or the Camera app (iOS).
5. The app automatically resolves `localhost` in `EXPO_PUBLIC_API_BASE_URL` to your PC's Expo LAN IP. If Windows Firewall blocks incoming connections on port `5000`, allow Node.js on your private network or adjust the **Server URL Override** inside the **Settings** tab.

## Scripts

- `npm.cmd start` — Start Expo dev server
- `npm.cmd run typecheck` — Run `tsc --noEmit`
- `npm.cmd test` — Run Jest & React Native Testing Library tests
- `npm.cmd run lint` — Run Expo ESLint checks
