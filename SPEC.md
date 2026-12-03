# Aaradhya Setu: Task 3 spec (Booking Workflow & Notifications, MERN)

Put this file in the repo root as `SPEC.md`. Antigravity should read it before coding.

## Goal
Admin moves a puja booking through a fixed workflow. Each move auto-creates a templated WhatsApp-style message (mocked), saved in MongoDB and shown as notification history.

Workflow (strict order, no skipping, no going back):
Booking Confirmed -> Puja Started -> Puja Completed -> Video Available

## Stack
- MongoDB (Mongoose), Express, React (Vite), Node 18+
- Monorepo: `/server`, `/client`
- Plain JS or TypeScript, pick one and stay consistent. No auth beyond a simple optional admin note (prototype).
- Windows friendly commands only.

## Data models
Booking
- bookingId (string, unique, e.g. AS-1001)
- devoteeName, phone, pujaName, pujaDate (Date), amount (Number)
- status (enum: Booking Confirmed, Puja Started, Puja Completed, Video Available), default Booking Confirmed
- videoUrl (string, optional, required when moving to Video Available)
- createdAt, updatedAt

Notification
- booking (ref), bookingId, devoteeName, phone
- channel ("WhatsApp (mock)")
- status (the workflow status that triggered it)
- message (rendered text)
- deliveryStatus ("mock-sent")
- createdAt

## Templates (editable in one file, `server/templates.js`)
- Booking Confirmed: "Namaste {{devoteeName}}, your booking {{bookingId}} for {{pujaName}} is confirmed. We will keep you updated."
- Puja Started: "Namaste {{devoteeName}}, your {{pujaName}} (booking {{bookingId}}) has started."
- Puja Completed: "Namaste {{devoteeName}}, your {{pujaName}} (booking {{bookingId}}) is completed. Blessings to you and your family."
- Video Available: "Namaste {{devoteeName}}, the video of your {{pujaName}} (booking {{bookingId}}) is ready: {{videoUrl}}"

## API
- GET  /api/bookings?search=&status=&sort=  list
- POST /api/bookings  create (also creates the "Booking Confirmed" notification)
- GET  /api/bookings/:id  details + its notifications
- PATCH /api/bookings/:id/advance  moves to next status only; body may carry videoUrl; returns booking + new notification. 400 on invalid transition or missing videoUrl at last step.
- GET  /api/notifications?bookingId=  history, newest first
- POST /api/seed  (dev only) inserts 8 dummy bookings in mixed states

Transition logic lives in one pure function (`server/workflow.js`) with a unit test.
Rendering lives in one pure function (`renderTemplate`) with a unit test.
Advance + notification insert should be done together (use a transaction if replica set, otherwise insert booking update then notification and handle errors clearly).

## UI (React)
1. Bookings page: table with Booking ID, devotee, puja, date, amount, status badge. Search box, status filter, sort by date/amount.
2. Booking detail page/drawer: info, a stepper showing the 4 stages with the current one highlighted, a single "Move to <next stage>" button (disabled at the end), video URL input shown only at the last step, and the notification history for that booking.
3. Notifications page: all history, message text, time, booking ID.
4. New booking form (modal).
5. Toast on success/error, loading and empty states, responsive for mobile.
6. Mock WhatsApp preview: render the message in a green chat bubble after advancing.

## Done means
- Seed, list, advance through all 4 stages for one booking, see 4 notifications in history.
- Invalid transitions rejected by the API (shown in UI and via curl).
- README with setup, env, API list, design decisions, screenshots.

## Env
server/.env.example: PORT=5000, MONGODB_URI=mongodb://127.0.0.1:27017/aaradhya_setu (or an Atlas URI)
client/.env.example: VITE_API_URL=http://localhost:5000
