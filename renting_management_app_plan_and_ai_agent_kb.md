# Expo Mobile-First Plan — Rent Management System (Finalized from Your Answers)

> **Stack**: Expo (SDK 52+), React Native, Expo Router, NativeWind, Reanimated, TanStack Query, Zustand, Expo SQLite (offline), Express (Node.js) + PostgreSQL, WebSockets, WhatsApp Business API, Iraqi payment gateways (ZainCash/QiCard APIs).  
> **Principles**: Mobile-first simplicity, ultra-clear UX, high performance, zero carryover/FIFO, owners subscribe (monthly), collectors/admins don’t. Arabic-first (English labels optional now).

---

## 0) Roles & Access (Locked)
- **Admin**: Full control. Creates buildings, renters, stakeholders (owners), collectors, expenses. Approves collectors’ expense uploads.
- **Collector**: Assigned to building(s). Views units & renters within assigned buildings, records payments (partial/full/advance TBD), uploads expenses (receipts/photos), prints/shares receipts. No structural edits.
- **Stakeholder (Owner)**: Subscribes to view *only* their linked buildings. Read-only dashboards: units, renters, rent status, and expenses (to see why expected rent was reduced). Owners can be linked to multiple buildings; buildings can have multiple owners (equal access for now; no ownership percentage).

---

## 1) Subscription Model (Owners Only)
- **Provider**: Iraqi payment gateways (**ZainCash**, **QiCard**) via backend API. (We keep the flow simple; no RevenueCat now.)
- **Plan**: Single fixed plan. Owners see capabilities before subscribing, but critical data is gated until payment.
- **Billing**: **Monthly**, auto-renewal, reminders, and automatic retry when funds become sufficient.
- **Onboarding**: Admin invites/links owners to buildings; owners sign in and subscribe inside the mobile app. (Self-onboarding can be added later.)

---

## 2) Finance Logic (No Carryover/FIFO)
- Mark **current period** as **paid / partial / unpaid**. Past debt not auto-applied.  
- Dashboard shows **indicator badges** like: “Unpaid last month” per renter (history-only signal).  
- **Payment Types**: Placeholder for **Partial / Full / Advance** (we keep flexibility; exact edge rules to be finalized later).  
- **Currency**: IQD integers. Optional **taxes/fees** toggles (configurable per building).
- **Receipts**: Required. **Mobile printing** + **Share (PDF / WhatsApp)**. Stored server-side; Owners see in-app; Renters get WhatsApp link (renters don’t have the app).

---

## 3) Expenses
- Admin has **Expenses** page: fixed salaries + live expenses (materials, etc.).  
- **Collectors** can upload expenses (photo + amount + note); **Admin approves**.  
- Owners see building **expense dashboards** to understand net position.

---

## 4) UX Strategy (Simple & Rich)
- **No visual floor canvas.** Keep a **simple hierarchical list**: Buildings → Floors → Units → Renter.  
- **Navigation (mobile)**: 4 tabs (Home, Buildings, Payments, Profile). Stacks for details.  
- **Home** = duties for collectors (monthly), KPIs for admins, subscription status for owners.  
- Arabic-first, with optional English labels for now.  
- Offline-first flows avoid complex pages; keep inputs minimal, touch targets ≥ 44px, consistent gestures (swipe for quick actions).

---

## 5) Realtime & Offline
- **Realtime**: WebSockets (Socket.IO) for pushes: payment recorded, expense approved, subscription activated, etc. All roles see updates instantly.
- **Offline**: Expo SQLite to store: assigned buildings, units, renters, due status, pending payments, pending expenses, and draft receipts. Background sync via `expo-background-fetch`. Conflict model: **server-wins** with minimal merge (no structural edits offline; just payments & expenses). Idempotent POSTs with client-generated IDs.

---

## 6) Data Model (Delta from previous)
New/updated tables (conceptual; SQL comes in Phase 0 deliverables):

- **users** (id, email_or_phone, password_hash, role: admin|collector|owner, status)
- **owners** (id, user_id, metadata)
- **buildings** (id, name, address, …)
- **building_owners** (building_id, owner_id) — many-to-many
- **collectors** (id, user_id)
- **collector_buildings** (collector_id, building_id) — many-to-many
- **floors** (id, building_id, level, name)
- **units** (id, floor_id, type, name, rent_amount, rent_period, tax_enabled bool)
- **renters** (id, name, phone, unit_id)
- **subscriptions** (id, owner_id, status, current_period_start, current_period_end, gateway, gateway_customer_id, next_retry_at)
- **payments** (id, unit_id or renter_id or lease_id, period_month, period_year, amount, type:partial|full|advance, paid_at, collector_id, receipt_id)
- **receipts** (id, payment_id, pdf_url, share_token, created_at)
- **expenses** (id, building_id, type:salary|live, amount, note, photo_url, created_by (collector/admin), status:pending|approved|rejected, approved_by, created_at)
- **events** (id, type, payload, created_at) — audit/log bus for WebSocket pushes

> Note: We keep **lease** optional for now (since no FIFO/carryover) and attach payments directly to **unit** (or renter) with `period_month/year` fields.

---

## 7) Backend (Express) — APIs (v1)
Auth
- `POST /v1/auth/login` (email/phone + password) → tokens
- `POST /v1/auth/register` (admin only) for collectors/owners
- `POST /v1/auth/refresh`

Owners & Subscriptions
- `GET /v1/owners/me/buildings` (owner-linked buildings)
- `GET /v1/subscription/me` (owner view status)
- `POST /v1/subscription/checkout` (creates gateway payment session)
- `POST /v1/subscription/webhook` (ZainCash/QiCard events)
- `POST /v1/subscription/retry` (manual retry)

Buildings/Structure
- `GET /v1/buildings` / `POST /v1/buildings`
- `GET /v1/buildings/:id` / `PATCH /v1/buildings/:id`
- `POST /v1/buildings/:id/owners` (link owners)
- `POST /v1/buildings/:id/collectors` (assign collectors)
- Floors: `POST /v1/buildings/:id/floors`, `GET /v1/buildings/:id/floors`
- Units: `POST /v1/floors/:id/units`, `GET /v1/floors/:id/units`, `PATCH /v1/units/:id`
- Renters: `POST /v1/units/:id/renter`, `GET /v1/units/:id/renter`, `PATCH /v1/renters/:id`

Payments & Receipts
- `GET /v1/units/:id/payments?month=&year=`
- `POST /v1/units/:id/payments` (type=partial|full|advance, amount, period_month/year)
- `GET /v1/payments/:id/receipt` (PDF)
- `POST /v1/payments/:id/receipt/share` (creates WhatsApp-friendly link via share_token)

Expenses
- `GET /v1/buildings/:id/expenses`
- `POST /v1/buildings/:id/expenses` (collector/admin)
- `PATCH /v1/expenses/:id` (approve/reject by admin)

Realtime & Sync
- `WS /v1/rt` (Socket.IO) — events: `payment_recorded`, `expense_approved`, `subscription_updated`
- Offline sync endpoints: `POST /v1/sync/payments`, `POST /v1/sync/expenses` (accept batch with client_ids; idempotent)

Access Control
- Middleware: role gate (admin/collector/owner), building scoping for collectors/owners.

---

## 8) Mobile Screens (Expo)
**Tabs**
- **Home**
  - Admin: KPIs (collected this month, pending, expenses), quick links
  - Collector: Duty list (this month’s due units), quick pay, recent payments
  - Owner: Subscription status, quick view of building KPIs
- **Buildings**
  - List → Building → Floors → Units → Renter
  - Unit detail: period status (paid/partial/unpaid), quick pay (collector)
- **Payments**
  - Recent payments (filters: building, date range)
  - Create payment (collector)
- **Profile**
  - Account, language (later), subscription (owner), logout

**Flows**
- **Owner subscription**: See capability preview → Checkout → Success → Data unlocked.
- **Collector payment**: Unit → Enter amount → Choose type → Confirm → Print/Share → Sync.
- **Collector expense**: Add photo + amount + note → Submit → Admin approves → Owner sees dashboard impact.

---

## 9) Notifications
- **Push** (Expo):  
  - Owner: rent collected / overdue / expense created/approved  
  - Collector: assigned building reminders (monthly duty), expense status  
  - Admin: anomaly alerts (high expenses, failed subscription retries)
- **WhatsApp**: Payment receipts & reminders to renters (no renter app). Backend composes templates.

---

## 10) Performance Tactics (Mobile)
- Use **FlashList** for long lists.  
- Pagination on all lists (default page size 20–30).  
- Image caching via `expo-image`.  
- Avoid heavy modals; use bottom sheets for quick actions.  
- Memoize selectors, keep components < 300 LOC.  
- Background fetch window small; send incremental sync batches.

---

## 11) Testing & Release
- **Unit**: Jest for utils, business services, allocation helpers.  
- **Component**: React Native Testing Library (forms, lists).  
- **E2E**: Detox/Maestro for critical flows (login, payment, receipt, expense upload, admin approval, owner view).  
- **Release**: EAS Build → TestFlight / Internal Testing → Production.  
- **OTA**: Expo Updates.  
- **Security**: strong password hashing, JWT rotation, role middleware, rate limiting on auth and payment endpoints.

---

## 12) Phases & Milestones (Lean)

### Phase 0 — Foundations (1 week)
- Setup Expo app skeleton + Router + NativeWind + Reanimated + Zustand + TanStack Query.  
- Offline SQLite schema (assigned buildings, units, renters, due table, pending payments, expenses).  
- Auth screens + role gating.  
- WebSocket connection + events store.  
- **Deliverable**: Login → see role-based Home (empty states), offline DB wired, WebSocket connected.

### Phase 1 — Structure & Linking (2 weeks)
- Admin screens: Create buildings/floors/units; renters CRUD; link owners; assign collectors.  
- Owners: read-only access to linked buildings.  
- Collectors: read-only structure for assigned buildings.  
- **Deliverable**: Simple hierarchical lists fully working; permissions enforced.

### Phase 2 — Payments & Receipts (2 weeks)
- Collector payment flow (partial/full/advance TBD UI flexible).  
- Receipt PDF + mobile print + WhatsApp share; server storage & links.  
- Realtime updates over WS to Admin/Owner.

### Phase 3 — Expenses (1–2 weeks)
- Collector expense upload (photo+note+amount).  
- Admin approve/reject.  
- Owners see expense dashboards + deltas from expected rent.

### Phase 4 — Subscriptions (2 weeks)
- Owner subscription checkout via ZainCash/QiCard.  
- Webhooks, retries, monthly renewal logic, reminders.  
- Gating: lock critical views until subscribed.

### Phase 5 — Offline & Sync Hardening (1 week)
- Full offline flow for collectors: payments & expenses queue, idempotent sync, conflict handling, background fetch.

### Phase 6 — Polish & Publish (ongoing)
- Perf tuning, accessibility, i18n hooks for future English, analytics events.  
- EAS builds, TestFlight / Play Store internal, production rollouts.

---

## 13) Tracker Template (JSON)
Create `docs/project-tracker.json` and keep it updated.

```json
{
  "version": 1,
  "milestones": [
    {
      "id": "phase-0",
      "title": "Foundations",
      "status": "in-progress",
      "start": "",
      "end": null,
      "steps": [
        { "id": "p0-s1", "title": "Expo skeleton & Router", "status": "todo" },
        { "id": "p0-s2", "title": "Auth screens + role gating", "status": "todo" },
        { "id": "p0-s3", "title": "Offline SQLite schema + adapters", "status": "todo" },
        { "id": "p0-s4", "title": "WebSocket connection & event store", "status": "todo" }
      ]
    },
    {
      "id": "phase-1",
      "title": "Structure & Linking",
      "status": "todo",
      "steps": [
        { "id": "p1-s1", "title": "CRUD: buildings/floors/units", "status": "todo" },
        { "id": "p1-s2", "title": "Renters CRUD", "status": "todo" },
        { "id": "p1-s3", "title": "Link owners to buildings", "status": "todo" },
        { "id": "p1-s4", "title": "Assign collectors to buildings", "status": "todo" }
      ]
    },
    {
      "id": "phase-2",
      "title": "Payments & Receipts",
      "status": "todo",
      "steps": [
        { "id": "p2-s1", "title": "Payment flow (collector)", "status": "todo" },
        { "id": "p2-s2", "title": "Receipt PDF + print + share", "status": "todo" },
        { "id": "p2-s3", "title": "WS push to admin/owner", "status": "todo" }
      ]
    },
    {
      "id": "phase-3",
      "title": "Expenses",
      "status": "todo",
      "steps": [
        { "id": "p3-s1", "title": "Expense upload (collector)", "status": "todo" },
        { "id": "p3-s2", "title": "Approve/reject (admin)", "status": "todo" },
        { "id": "p3-s3", "title": "Owner expense dashboard", "status": "todo" }
      ]
    },
    {
      "id": "phase-4",
      "title": "Subscriptions",
      "status": "todo",
      "steps": [
        { "id": "p4-s1", "title": "Checkout + webhooks (ZainCash/QiCard)", "status": "todo" },
        { "id": "p4-s2", "title": "Gating critical data", "status": "todo" },
        { "id": "p4-s3", "title": "Retry + reminders", "status": "todo" }
      ]
    },
    {
      "id": "phase-5",
      "title": "Offline & Sync Hardening",
      "status": "todo",
      "steps": [
        { "id": "p5-s1", "title": "Queue + idempotent sync", "status": "todo" },
        { "id": "p5-s2", "title": "Background fetch & conflict rules", "status": "todo" }
      ]
    },
    {
      "id": "phase-6",
      "title": "Polish & Publish",
      "status": "todo",
      "steps": [
        { "id": "p6-s1", "title": "Perf tuning + a11y", "status": "todo" },
        { "id": "p6-s2", "title": "EAS builds + store submission", "status": "todo" }
      ]
    }
  ]
}
```

**Rules**: The agent must update this after each PR. `status`: `todo` | `in-progress` | `done` | `blocked` (add `reason`).

---

## 14) Immediate Dev Tasks (Agent-Ready)
- Scaffold Expo app with Router, NativeWind, Reanimated, Zustand, TanStack Query.
- Implement auth (email/phone + password) screens and role-based boot flow.
- Set up offline SQLite tables & adapters (assigned buildings, units, renters, dues, pending payments, pending expenses).
- Implement WebSocket client module (Socket.IO) + event store.
- Build Phase 1 CRUD screens for admin (simple lists) and read-only for collectors/owners.

---

If you want, I can now generate:
1) **SQL migration scripts** for the new/changed tables,  
2) **Express route stubs** that match the API list above,  
3) **Expo folder scaffold** with sample screens and providers wired (auth, query, ws, offline).

