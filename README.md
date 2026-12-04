# Aaradhya Setu — Puja Booking Workflow & Notifications (MERN)

Admin portal for managing puja bookings through a strict 4-stage workflow. Every stage transition automatically generates a templated WhatsApp-style notification (mocked), persists it to MongoDB, and displays it in the booking's notification history and global message log.

---

## Screenshots

### Bookings Dashboard
Summary cards, multi-filter toolbar (`FilterSelect`), 7-column table with WhatsApp/View/More actions, and responsive mobile cards:

![Puja Bookings Dashboard](docs/screenshots/bookings-dashboard.png)

### Booking Detail & Vertical Notification Timeline
4-stage workflow stepper, booking details, and vertical notification timeline with status-tinted cards and video action links:

![Booking Detail and Notification Timeline](docs/screenshots/booking-detail-timeline.png)

### Notification History
Global WhatsApp (mock) message log with Booking ID filter, devotee phone number, and clickable video links:

![Notification History](docs/screenshots/notifications-history.png)

---

## Stack

- **Backend**: Node.js (v18+), Express, Mongoose (MongoDB)
- **Frontend**: React 19, Vite, React Router, Tailwind CSS v4, Headless UI (`@headlessui/react`)
- **Testing**: Built-in Node test runner (`node:test` + `node:assert/strict`)

---

## Workflow Diagram

```text
+-------------------+     +--------------+     +----------------+     +-----------------+
| Booking Confirmed | --> | Puja Started | --> | Puja Completed | --> | Video Available |
+-------------------+     +--------------+     +----------------+     +-----------------+
  (on POST create)                              (requires videoUrl)     (terminal stage)

Rules:
- Strict forward-only progression (no skipping stages, no moving backward).
- Advancing from "Puja Completed" to "Video Available" requires a non-empty `videoUrl`.
- Advancing past "Video Available" is rejected with HTTP 400.
```

---

## Setup on Windows (PowerShell)

### Prerequisites
- Node.js 18+ (`node -v`)
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Start the Backend (`/server`)
```powershell
cd server
Copy-Item .env.example .env
npm install
npm run dev
```

Run unit tests:
```powershell
npm test --prefix server
```

### 2. Start the Frontend (`/client`)
Open a second PowerShell terminal:
```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser and click **Seed Demo Data** to load 8 sample bookings.

### Environment Variables

`server/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/aaradhya_setu
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
```

`client/.env.example`:
```env
VITE_API_URL=http://localhost:5000
```

---

## API Reference

| Method | Endpoint | Query / Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health`, `/api/health` | — | Health check for UptimeRobot & Render (`{ status: "ok", db: "connected", uptime, timestamp }`) |
| `GET` | `/api/bookings` | `?search=&status=&sort=` | List bookings with search, status filter, and sort (`date_asc`, `date_desc`, `amount_asc`, `amount_desc`, `-createdAt`) |
| `POST` | `/api/bookings` | `{ devoteeName, phone, pujaName, pujaDate, amount }` | Create a booking at `Booking Confirmed` and insert its initial notification (`201`) |
| `GET` | `/api/bookings/:id` | `:id` (`_id` or `bookingId`) | Get booking details and its notifications sorted newest first |
| `PATCH` | `/api/bookings/:id/advance` | `{ videoUrl? }` | Advance to the next stage only and insert the new notification (`400` on invalid transition or missing `videoUrl`; `409` on concurrent update) |
| `GET` | `/api/notifications` | `?bookingId=` | List notification history, newest first |
| `POST` | `/api/seed` | — | Dev-only (`NODE_ENV !== "production"`): resets and seeds 8 bookings with matching notifications |

---

## Data Models

### `Booking` (`server/models/Booking.js`)
- `bookingId` (`String`, required, unique, e.g. `AS-1001`)
- `devoteeName` (`String`, required)
- `phone` (`String`, required)
- `pujaName` (`String`, required)
- `pujaDate` (`Date`, required)
- `amount` (`Number`, required, `min: 0`)
- `status` (`String`, enum of the 4 workflow stages, default `'Booking Confirmed'`)
- `videoUrl` (`String`, optional, required when moving to `'Video Available'`)
- `createdAt`, `updatedAt` (`Date`, via Mongoose `timestamps: true`)

### `Notification` (`server/models/Notification.js`)
- `booking` (`ObjectId` ref `'Booking'`, required)
- `bookingId` (`String`, required)
- `devoteeName` (`String`, required)
- `phone` (`String`, required)
- `channel` (`String`, default `'WhatsApp (mock)'`)
- `status` (`String`, required — workflow stage that triggered it)
- `message` (`String`, required — rendered template text)
- `deliveryStatus` (`String`, default `'mock-sent'`)
- `createdAt` (`Date`)

---

## Key Design Decisions

1. **Why a pure transition function (`server/workflow.js`)?**
   `advanceWorkflow(currentStatus, payload)` has zero database or Express dependencies. It takes the current state and input, validates the next step, and returns `{ ok, nextStatus, videoUrl }` or `{ ok: false, error }`. This makes the state machine trivial to unit test with `node:test` and guarantees the API route cannot drift from the workflow rules.
2. **Why keep templates in one file (`server/templates.js`)?**
   Centralizing `TEMPLATES` and `renderTemplate(status, data)` in a single module lets non-engineering or product stakeholders update message copy in one place without touching route handlers, database models, or UI components.
3. **Why store notifications as separate documents instead of embedding them in `Booking`?**
   - Supports global cross-booking queries (`GET /api/notifications` sorted newest first) without scanning or unwinding every booking document.
   - Keeps `Booking` documents small and cleanly indexed.
   - Mirrors real-world messaging logs where each outbound message has its own delivery status, timestamps, and future provider metadata (e.g., WhatsApp message ID, retry count, webhook status).

---

## Limitations & What I Would Do Next

- **Real WhatsApp Integration**: Replace the mock notification insert with the Meta WhatsApp Cloud API (or Twilio), storing the provider `messageId` and updating `deliveryStatus` (`queued` → `sent` → `delivered` → `read`) via delivery webhooks.
- **Authentication & Authorization**: Add admin authentication (JWT or session cookies) and role-based access control so only authorized staff can create or advance bookings.
- **Background Queue & Retries**: Decouple HTTP responses from third-party messaging latency by pushing notification jobs to a queue (e.g., BullMQ + Redis) with exponential-backoff retries, idempotency keys per `(bookingId, status)`, and a dead-letter queue for failed sends.
- **Automated Integration Tests**: Add Supertest + `mongodb-memory-server` tests covering full HTTP route validation and concurrency guards alongside the existing unit tests.

---

## Deployment

> Never commit `.env` files or database credentials. Both `server/.gitignore` and `client/.gitignore` exclude `.env`.

### 1. Database (MongoDB Atlas)
1. Create a free M0 cluster in MongoDB Atlas and a database user.
2. Under **Network Access**, allow access from Render's outbound IPs (or `0.0.0.0/0` for prototype testing).
3. Copy the connection string (e.g. `mongodb+srv://<user>:<password>@cluster.mongodb.net/aaradhya_setu`).

### 2. Backend (Render Web Service)
1. Create a new **Web Service** on Render connected to your repository.
2. Configure the service:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add environment variables in Render:
   - `MONGODB_URI`: your MongoDB Atlas URI
   - `NODE_ENV`: `production`
   - `CLIENT_ORIGIN`: your deployed frontend URL (e.g. `https://aaradhya-setu.vercel.app`, comma-separated if multiple)
   - `PORT`: Render sets this automatically (the server reads `process.env.PORT`)
4. Verify deployment via `GET https://<your-render-service>.onrender.com/api/health` → `{ "status": "ok" }`.

### 3. Frontend (Vercel or Netlify)
1. Import the repository into **Vercel** or **Netlify**:
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. Add environment variable:
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com`
3. SPA routing on page refresh is pre-configured via:
   - `client/vercel.json` (Vercel rewrites)
   - `client/public/_redirects` (Netlify `/* /index.html 200`)
