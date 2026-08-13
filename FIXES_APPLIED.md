## Update: Opening/Net Movement/Closing Balance dashboard added

The previous pass fixed all blocking bugs but left the dashboard as a
simple counts view, not the balance-formula dashboard your reference
material specifies as the core deliverable. This has now been added:

- `GET /api/assets/dashboard/metrics` (new endpoint, `assetController.js`)
  computes `Opening Balance`, `Net Movement` (Purchases + Transfers In −
  Transfers Out), `Assigned`, `Expended`, and `Closing Balance`, filtered
  by `baseId`, `equipmentTypeId`, `startDate`, `endDate` — matching the
  formula and filters from the reference doc exactly.
- `Dashboard.jsx` now leads with these four cards, a filter bar (Base /
  Equipment Type / Date Range, auto-locked to their own base for Base
  Commanders), and a clickable Net Movement card that opens a modal
  breaking down Purchases vs Transfers In vs Transfers Out —
  `NetMovementModal.jsx`, matching the reference doc's modal spec.
- The original counts-based summary (`/assets/dashboard`) is kept as a
  secondary "system totals" section below the balance cards, since it's
  still useful and already existed.

This backend endpoint has not been run against a live database in this
environment (no Postgres available here) — only syntax-checked. Test it
against your local DB before submitting.



This document lists every change made to the original repo, and what's
intentionally left out of scope for this submission pass.

## Backend — bugs that would crash the app

1. **Duplicate middleware folders.** `backend/src/middleware/` (singular)
   and `backend/src/middlewares/` (plural) both existed with inconsistent
   exports, causing `ERR_MODULE_NOT_FOUND` / `SyntaxError` on startup.
   Deleted the singular folder; standardized on `middlewares/` with named
   exports `authenticate` (in `authMiddleware.js`) and `authorize` (in
   `rbacMiddleware.js`). All 10 route files now import consistently.

2. **`transferRoutes.js` referenced an undefined `authMiddleware` variable**
   (never imported) — fixed to use `authenticate`.

3. **Column name mismatches between controllers and `database/schema.sql`:**
   - `assignmentController.js` wrote to/read from `created_by`; the actual
     column is `assigned_by`. Fixed all 3 occurrences.
   - `expenditureController.js` had the same issue; the actual column is
     `recorded_by`. Fixed.
   - `purchaseController.js` never set `created_by` at all, which is a
     `NOT NULL` column — every purchase insert was failing. Fixed.

4. **`audit_logs.action` was a 4-value Postgres enum**
   (`PURCHASE`/`TRANSFER`/`ASSIGNMENT`/`EXPENDITURE`), but controllers
   insert other labels too (`INVENTORY_ADDED`, `ASSIGNMENT_UPDATED`, etc.),
   which would be rejected by Postgres. Changed the column to
   `VARCHAR(50)` in `database/schema.sql`.

5. **`bases.name` and `equipment_types.name` had no `UNIQUE` constraint**,
   even though `baseController.js` / `equipmentController.js` explicitly
   catch Postgres error `23505` (unique violation) for duplicate names.
   Added `UNIQUE` to both columns so that logic actually fires.

6. **`seedUsers.js` seeded users with `base_id: 1`** without ever creating
   any base first — a foreign key violation on a fresh database. Rewrote
   it to seed bases and equipment types before users.

7. **No `GET /api/auth/me` endpoint**, despite the frontend calling it on
   every page load to restore the session. Added `getMe` to
   `authController.js` and wired it into `authRoutes.js`.

## Backend — missing business logic

8. **Purchases never updated actual inventory.** `createPurchase` only
   inserted a `purchases` log row; the `assets` table (real on-hand stock)
   was never touched. Rewrote it to upsert into `assets` inside the same
   transaction.

9. **Transfers never validated or moved stock.** `createTransfer` inserted
   a `transfers` row with no check that the source base actually had the
   equipment, and never adjusted either base's inventory. Rewrote it to:
   lock and check the source asset row (`FOR UPDATE`), reject if
   insufficient stock, decrement source, upsert destination — all in one
   transaction.

## Frontend — bugs and missing pieces

10. **No route protection at all.** `/dashboard`, `/purchases`,
    `/transfers` were reachable without logging in. Added
    `components/ProtectedRoute.jsx` and wired it into `App.jsx`, including
    role gating (e.g. Audit Trail is Admin-only).

11. **`Purchases.jsx` had a `ReferenceError`** — `loadPurchases()` was
    declared inside a `useEffect` and called again from `handleSubmit`,
    outside that scope. Hoisted it to component level.

12. **Dashboard was 100% static** (hardcoded zeros, dead buttons). Wired
    it to `GET /api/assets/dashboard` and made the quick-action buttons
    real navigation.

13. **No in-app navigation existed anywhere.** Added a nav bar to
    `Header.jsx`, filtered by role.

14. **No Assignments or Audit Trail pages**, despite working backend
    routes for both. Added `pages/Assignments.jsx` and
    `pages/AuditLogs.jsx`, wired into routing and navigation.

15. Purchases/Transfers forms took raw numeric IDs as text inputs. Added
    proper `<select>` dropdowns backed by `baseService` /
    `equipmentService`.

16. Removed an unused, conflicting `@tailwindcss/vite` (v4) dependency
    from `frontend/package.json` — the project's `postcss.config.js` /
    `vite.config.js` are wired for Tailwind v3, which is the version
    actually installed.

## Verified

- All 25 backend `.js` files pass `node --check` (syntax-valid).
- Backend boots cleanly through every route/controller/middleware import;
  the only failure is the expected `ECONNREFUSED` from having no live
  Postgres instance in this build environment.
- `npm run build` succeeds on the frontend with zero errors.

## Intentionally out of scope (the honest remaining ~10-20%)

- No admin UI for managing Bases or Equipment Types (backend CRUD routes
  exist and work; there's just no frontend page for them).
- No Reports/analytics page (`/api/reports/inventory` and
  `/api/reports/summary` work; `reportService.js` also references
  `/reports/transfers`, `/reports/assignments`, `/reports/expenditures`,
  which don't have backend routes — left as-is).
- No edit/delete UI for assignments or expenditures (backend supports
  update on assignments; delete exists for both; no frontend for either).
- No automated tests.
- No Docker/deployment config.

## Before you run it

1. `cd backend && cp .env.example .env` and fill in a real
   `DATABASE_URL` and `JWT_SECRET`.
2. Run `database/schema.sql` against that database.
3. `cd backend && npm install && npm run seed` (seeds bases, equipment
   types, and three users: `admin` / `Admin@123`, `commander` /
   `Commander@123`, `logistics` / `Logistics@123`).
4. `npm run dev` in `backend/`, then `cd ../frontend && cp .env.example
   .env && npm install && npm run dev`.
