# EXPLAIN.md — Code Walkthrough & Interview Prep

## 1-Page Code Walkthrough

### Backend (`/server`)
- **`index.js` & `app.js`**: `index.js` loads `.env`, connects Mongoose to MongoDB, and starts Express. `app.js` configures CORS, JSON parsing, mounts `/api/bookings`, `/api/notifications`, `/api/seed`, `/api/health`, and centralizes 404 + Mongoose/JSON error responses.
- **`workflow.js`**: Exports `WORKFLOW_STAGES` and the pure `advanceWorkflow(currentStatus, payload)` function. Enforces strict linear progression (`Booking Confirmed` → `Puja Started` → `Puja Completed` → `Video Available`) and requires a non-empty `videoUrl` for the final step.
- **`templates.js`**: Exports `TEMPLATES` and the pure `renderTemplate(status, data)` function that interpolates `{{key}}` placeholders.
- **`models/Booking.js` & `models/Notification.js`**: Mongoose schemas with validation and timestamps.
- **`routes/bookings.js`**:
  - `GET /`: Builds a regex search across `bookingId`, `devoteeName`, `pujaName`, `phone`, optional `status` filter, and sorting.
  - `POST /`: Validates input, generates the next `AS-XXXX` ID, and creates the `Booking` + initial `Booking Confirmed` `Notification`.
  - `GET /:id`: Looks up by MongoDB `_id` or `bookingId` and returns `{ booking, notifications }`.
  - `PATCH /:id/advance`: Validates transition via `advanceWorkflow`, performs a conditional atomic `findOneAndUpdate({ ...query, status: previousStatus })` to prevent concurrent duplicate advances, renders the template, and inserts the new `Notification`.
- **`utils/transaction.js`**: Runs booking + notification writes inside a MongoDB transaction on replica sets and falls back gracefully with manual rollback on standalone MongoDB instances.

### Frontend (`/client`)
- **`src/api.js`**: Thin `fetch` wrapper around `VITE_API_URL` that throws readable errors from `{ error }` JSON responses.
- **`src/components/Layout.jsx`**: Deep espresso (`#241710`) left sidebar on desktop with Headless UI `Disclosure` hamburger drawer on mobile, warm sandalwood cream (`#FAF4EB`) canvas, and `ToastProvider` (`src/context/ToastContext.jsx`).
- **`src/pages/BookingsPage.jsx`**: Header with lotus motif, 4 dynamic summary cards (`Total Bookings`, `Video Available`, `Puja Started`, `Puja Completed`), search + custom `FilterSelect` toolbar (Puja type, Status, Date Range, Sort, Clear filters), 7-column desktop table with WhatsApp/View/More (`Menu`) actions, mobile stacked cards, and `NewBookingModal` (Headless UI `Dialog` with custom `DatePicker` calendar and `PhoneInput` country-code + 10-digit validation).
- **`src/pages/BookingDetailPage.jsx`**: Soft lotus-pink header card, booking info tiles, `WorkflowStepper` (4-stage timeline), conditional `videoUrl` input at `Puja Completed`, `useRef` + `disabled` double-click guard on **Move to next stage**, and `NotificationTimeline` (vertical activity feed with status-tinted cards, WhatsApp footer, and video action link).
- **`src/pages/NotificationsPage.jsx`**: Global notification log with `bookingId` filter.

---

## 8 Likely Interview Questions & Short Answers

1. **Why did you put workflow transitions in a pure function (`advanceWorkflow`) instead of inside the Express route?**
   Separating business rules from HTTP/DB plumbing makes the state machine deterministic, easy to read, and unit-testable with zero mocking (`node:test`).

2. **How do you prevent duplicate notifications if an admin double-clicks "Move to next stage"?**
   Two layers: on the client, a synchronous `useRef` lock (`advancingRef`) blocks a second click before React re-renders the disabled button; on the server, `PATCH /api/bookings/:id/advance` uses a conditional `findOneAndUpdate` matching `status: previousStatus`, so a concurrent second request gets `409 Conflict` instead of inserting a duplicate notification.

3. **How do you ensure booking updates and notification inserts stay consistent without requiring a MongoDB replica set in local dev?**
   `withOptionalTransaction` attempts a Mongoose session transaction. If MongoDB is running standalone and throws the replica-set `IllegalOperation` error, it falls back to sequential execution and rolls back the booking change if the notification insert fails.

4. **Why store `Notification` in its own collection instead of an embedded array inside `Booking`?**
   The app needs a global chronological feed (`GET /api/notifications`) across all bookings, plus each notification will eventually track its own WhatsApp provider ID, delivery webhook status, and retry metadata without bloating `Booking` documents.

5. **What bug did you hit with `generateBookingId()` after seeding, and how did you fix it?**
   `Booking.insertMany` gave all 8 seeded bookings the same `createdAt` timestamp, so sorting by `createdAt: -1` didn't reliably return `AS-1008`, causing a `409` duplicate key error on `POST /api/bookings`. I fixed it by computing the max numeric suffix across existing `AS-*` IDs and incrementing from there.

6. **How is the UI responsive between desktop and mobile (`360px`–`390px`)?**
   Mobile uses a Headless UI `Disclosure` hamburger menu, renders bookings as stacked cards (`md:hidden`) instead of a wide table (`hidden md:block`), and applies `min-width: 0` + `overflow-wrap: anywhere` so long video URLs wrap cleanly without horizontal scroll.

7. **Why did you use Headless UI + Tailwind CSS instead of Obsidian UI?**
   `obsidian-ui` is unpublished on npm (`404`), so I used Headless UI (`@headlessui/react`) for accessible `Dialog` modals and `Disclosure` mobile navigation, styled with Tailwind CSS v4 and custom CSS theme tokens.

8. **How would you evolve this prototype for production WhatsApp delivery?**
   Move message sending to an async job queue (e.g., BullMQ + Redis) with idempotency keys per `(bookingId, status)`, exponential-backoff retries, Meta WhatsApp Cloud API integration, and a webhook endpoint to update `deliveryStatus` (`sent` → `delivered` → `read`).
