# Renting Management App – Development Plan & AI Agent Knowledge Base

This document serves as the **base knowledge** for the AI agent when building the Renting Management App. The app must be **fully Arabic, cutting-edge UI, high performance, flexible, cleanly structured, and maintainable**. Each phase must be thoroughly tested before moving on.

---

## 🎯 Vision

* **Desktop (heavy use):** Admin creates building structures visually (buildings → floors → shops/apartments). Assign renter details, rent type (monthly/annual), amounts, and carryover rules. Full editing flexibility.
* **Tablet/Mobile (daily use):** Collect rent, mark payments (partial, advance, full), and print receipts. Receipts sync across three parties (renter, collector, admin). No editing/creation on mobile.
* **Hosting:** VPS on Hostinger (Node.js backend + Next.js frontend + PostgreSQL DB).
* **Focus:** Performance and functionality first. UI should be visually appealing but lightweight.
* **Future-ready:** Expand with bonus features later (analytics, ERP-lite).

---

## 📐 Architecture Overview

* **Frontend:** Next.js (React, PWA, RTL Arabic, responsive).
* **Backend:** Node.js (Express) + PostgreSQL.
* **Notifications:** WhatsApp Business API (free tier if possible) + optional push.
* **Database:** PostgreSQL with normalized schema (buildings, floors, units, renters, leases, payments, receipts).
* **Routing:** Clean, nested navigation. Easy to reach entities.
* **Dev Practices:** Modular, structured code, no long files, no nested logic. Each feature = self-contained.

---

## 🚀 Phase Plan

### **Phase 0 – Project Setup**

* Initialize monorepo or clean folder structure.
* Setup Next.js frontend + Express backend.
* Connect PostgreSQL.
* Add linting, formatting, testing frameworks.
* Create `docs/project-tracker.json` to track progress.

### **Phase 1 – Desktop Building/Unit Creator**

* Create new building (name, floors count, details).
* Visual floor/unit editor (lightweight but appealing).
* Assign renter details, rent type (monthly/annual), rent amount.
* Save/edit building structures.

### **Phase 2 – Rent Tracking Core**

* Payment management (partial, advance, full).
* Carryover system.
* Receipt generation (3 copies: renter, collector, admin).
* Store receipts linked to renters.
* Admin sees comprehensive receipt list.

### **Phase 3 – Mobile/Tablet Collector App**

* **Mobile-optimized payment dashboard** with touch-friendly interface, swipe gestures, and voice search.
* **Field rent collection interface** with camera integration, GPS tracking, and instant receipt generation.
* **Full offline CRUD with background sync** using IndexedDB, conflict resolution, and service workers.
* **Progressive Web App features** including push notifications, offline caching, and app-like installation.
* **Cross-platform optimization** for iOS/Android with responsive design and accessibility features.

### **Phase 4 – Notifications & Smart Logic**

* Status colors (paid, due soon, overdue).
* WhatsApp reminders.
* Optional push notifications.

### **Phase 5 – Analytics & Bonus Features**

* KPI dashboards.
* Export reports.
* Expense tracking.
* Role-based access.
* AI-powered insights.

---

## 🧭 Best Practices

* **Code Structure**

  * `apps/` → frontend, backend.
  * `packages/` → shared libs, models, UI components.
  * File size < 400 lines, no nested logic.
  * Controllers = orchestration only, Services = business logic.

* **Testing**

  * Unit tests for backend.
  * Component tests (Storybook).
  * E2E tests with Playwright.

* **Performance**

  * Postgres indexes on critical fields (due_date, renter_name).
  * Pagination + lazy loading.
  * Service workers for caching + offline sync.
  * Optimize React rendering (memoization, virtualization).
  * Mobile-first performance optimization (<2s load time, <100ms interaction).
  * IndexedDB for offline storage with background sync.
  * PWA features for app-like experience.

---

## ✅ AI Agent Rules

* Always scaffold **modular, clean code**.
* No long files or deeply nested logic.
* Each feature = independent module with tests.
* Generate components with Storybook stories + test files.
* Backend: services handle logic, controllers just call services.
* Frontend: break down UI into small, reusable components.
* Always include RTL & Arabic support.
* After each phase → update `docs/project-tracker.json` with step status.
* Mobile-first design with touch-optimized interfaces (min 44px touch targets).
* Offline-first architecture with robust sync capabilities.
* Cross-platform compatibility for iOS/Android devices.
