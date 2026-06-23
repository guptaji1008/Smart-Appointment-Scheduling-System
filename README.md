# Smart Appointment Scheduling System

A full-stack appointment booking application built with the **MERN stack**. Users register, browse system-generated slots, book one appointment per day, and cancel within a defined window. The core focus of the implementation is **data integrity under concurrent load** — making sure two users can never book the same slot — alongside clean layering, consistent API responses, and a simple, responsive interface.

## Tech stack

**Backend** — Node.js, Express, MongoDB (Mongoose), JWT authentication, Zod validation, Jest tests.
**Frontend** — React 18, Vite, React Router, Axios, Tailwind CSS v4.

## Repository structure

```
.
├── backend/        Node + Express REST API
└── frontend/       React + Tailwind client
```

---

## Architecture

The backend uses strict separation of concerns. A request flows top to bottom, and each layer has a single responsibility:

```
routes/         HTTP endpoints, attach auth + validation middleware
  → controllers/    thin; call a service and shape the response
    → services/       all business rules and the booking transaction
      → repositories/   the only layer that talks to the database
        → models/         Mongoose schemas + the indexes that enforce rules
```

Cross-cutting pieces: centralized request validation, JWT auth middleware, a single error handler that shapes every error response, and shared response/error helpers.

The frontend mirrors this discipline: every HTTP call goes through one Axios instance with interceptors, authentication lives in a single context, and the UI is built from small reusable components.

---

## The core requirement: concurrency-safe booking

Double-booking is prevented at three layers, each stronger than the last:

1. **Application validations** — checks for past dates, one-booking-per-day, and overlapping times. These produce friendly errors in the common, uncontended case.

2. **Atomic claim** — a slot is booked with a single conditional update:

   ```js
   Slot.findOneAndUpdate(
     { _id: slotId, status: 'available' },   // the WHERE clause acts as the lock
     { $set: { status: 'booked', bookedBy: userId } },
     { new: true, session }
   );
   ```

   MongoDB guarantees that only one of many concurrent updates can match `status: 'available'`. The losers receive `null` and a clean `409 Conflict`. There is no read-then-write gap to exploit.

3. **Unique indexes** — partial unique indexes on the `Appointment` collection (`{ user, day }` and `{ slot }`, both filtered to `status: 'booked'`) are the final backstop. Even if two requests pass the application checks at the exact same instant, the database itself refuses the second write.

The slot claim and the appointment record are committed together inside a **transaction**, so the system never ends up in a half-booked state. This behaviour is proven by an automated test that fires multiple simultaneous bookings at a single slot and asserts exactly one succeeds.

---

## Business rules

- A user may hold at most **one active booking per calendar day** (enforced by a unique index).
- **No overlapping** appointments for a user.
- **No bookings** for past dates or times.
- **Cancellation** is allowed only up to a configurable window before the start time (default 120 minutes).

## API endpoints

| Method | Path                                     | Auth | Description                       |
|--------|------------------------------------------|------|-----------------------------------|
| POST   | `/api/auth/register`                     | —    | Create account, returns JWT       |
| POST   | `/api/auth/login`                        | —    | Log in, returns JWT               |
| GET    | `/api/auth/me`                           | ✓    | Current user                      |
| GET    | `/api/slots?date=&status=&page=&limit=`  | —    | List slots (filter + pagination)  |
| POST   | `/api/appointments`                      | ✓    | Book a slot `{ slotId }`          |
| GET    | `/api/appointments/me`                   | ✓    | Current user's appointments       |
| PATCH  | `/api/appointments/:id/cancel`           | ✓    | Cancel an appointment             |

Every endpoint returns the same envelope:

```jsonc
// success
{ "success": true, "message": "Appointment booked", "data": { /* ... */ } }
// error
{ "success": false, "message": "Slot is no longer available", "errors": [ /* optional */ ] }
```

---

## Getting started

### Prerequisites

- Node.js 18+
- A MongoDB connection string. **Transactions require a replica set** — MongoDB Atlas is one by default, so an Atlas URI works as-is. For a fully local run, use Docker (below), which starts MongoDB as a single-node replica set.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # paste your MongoDB URI and a JWT secret
npm run seed                # populate 5 days of hourly slots
npm run dev                 # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # starts on http://localhost:5173
```

The frontend dev server proxies `/api` to the backend, so no CORS configuration or environment file is needed for local development. Start the backend first.

### Run the backend with Docker

```bash
cd backend
docker compose up --build   # API + MongoDB replica set, no Atlas needed
```

---

## Tests

```bash
cd backend
npm test
```

The concurrency test spins up an in-memory MongoDB replica set, so it needs no external database. It fires several simultaneous bookings at one slot and verifies that exactly one wins and the rest are cleanly rejected.

---

## Frontend features

- Register / login with JWT stored client-side; the session is restored on reload.
- Responsive slot grid (1 column on mobile, up to 3 on desktop) with date and status filtering and pagination.
- **Optimistic booking**: a slot flips to "booked" instantly and rolls back if the request fails.
- A "My bookings" view with in-place cancellation.
- Clear loading, success, and error states throughout.

---

## Assumptions

- All times are stored and compared in **UTC**. A calendar day is normalized to `00:00:00.000 UTC`; the frontend converts times to the viewer's local timezone for display.
- Slots are **system-generated** (see `npm run seed`). There is no admin slot-creation endpoint, as it was outside the assignment scope.
- The cancellation window defaults to **120 minutes** and is configurable via the `CANCELLATION_WINDOW_MINUTES` environment variable.
- The JWT is delivered as a server-set **httpOnly cookie**, so it is never accessible to client-side JavaScript (protecting it from XSS). The frontend never reads or stores the token; the cookie is sent automatically with each request via `withCredentials`. CORS is configured with `credentials: true`, and logout clears the cookie server-side. The cookie uses `sameSite: 'lax'` (suited to the same-origin dev proxy); a cross-domain production deploy would use `sameSite: 'none'` with `secure: true`.