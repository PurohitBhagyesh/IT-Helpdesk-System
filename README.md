# IT Helpdesk System

A minimal, full-stack **MERN** IT incident intake, automated triage, and ticket management platform built with **HTML5**, **CSS3**, **Bootstrap 5**, **JavaScript**, **React.js**, **Node.js**, **Express.js**, and **MongoDB**.

- **Live App:** https://ithelpdesksystem.devs.surf/
- **API:** https://it-helpdesk-api-455v.onrender.com
- **API Health:** https://it-helpdesk-api-455v.onrender.com/api/health

> The API runs on Render's free plan, so the first request after a period of inactivity can take up to a minute while the service wakes up.

---

## Tech Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Bootstrap 5, JavaScript, React 18, React Router | Master Page layout (`Layout.jsx`), responsive grids, role-based portals, SVG pie charts |
| **Backend** | Node.js, Express.js | REST APIs for auth, tickets, automated triage, users, enquiries, analytics stats |
| **Database** | MongoDB, Mongoose ODM, IndexedDB | `User`, `Ticket`, and `Enquiry` collections (`MONGO_URI`, `backend/localdb/`, or browser `it_helpdesk_localdb`) |

---

## Core Features

- **Dual Portal Authentication & Company Enrollment:**
  - **Employee & IT Staff Portal:** Dedicated sign-in for Employees and IT Technicians with password visibility toggles, inline validation, and role-labeled demo accounts.
  - **Admin Portal & Company Enrollment:** Dedicated administrator sign-in plus **Enroll your company** onboarding with organization name, department selection, live password strength checklist (minimum 8 characters, 1 uppercase, 1 lowercase), and password confirmation.
- **Responsive Monochrome Obsidian UI:** Dark charcoal/obsidian surfaces adapt across desktop, tablet, and mobile layouts, with minimal blue focus/active states, red required-field indicators, dot-free badges/timelines, and smooth page and tab transitions that respect `prefers-reduced-motion`.
- **Employee Incident Desk:** Submit hardware, software, network, or access tickets with search and status filters; rule-based keyword triage assigns category, priority, and initial troubleshooting steps automatically.
- **IT Technician Support Queue:** Filter incoming and assigned queues by priority or keyword, claim open tickets (`IN_PROGRESS`), re-route with logged system reasons, collaborate in the ticket thread, and close with final resolution notes (`RESOLVED`).
- **Ticket Lifecycle & Activity Timeline:** Track every incident across a 3-stage lifecycle (`Open` → `In progress` → `Resolved`) with chronological activity events and direct messaging.
- **Admin Dashboard & Mailbox:** Monitor KPI cards alongside interactive monochrome **SVG Pie Charts** for **Incidents by category** and **Priority breakdown**, filter the organization ticket ledger, provision/edit/delete user accounts, and process **Contact administrator** enquiries. Mailbox CODE identifiers are clearly centered; marking an enquiry (`Marked`) notifies the Employee or IT Technician in their workspace.
- **Account Menu:** Use the right-aligned three-line header menu to view account details and sign out; Employees and IT Technicians can also open the Contact administrator form from this menu.
- **Persistent LocalDB Fallback:** Stores users, tickets, messages, and enquiries in browser **IndexedDB** (`it_helpdesk_localdb`, mirrored to `localStorage`) when offline, and persists embedded MongoDB data to `backend/localdb/` on local server runs.

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Employee | `john.doe@company.com` | `employee123` |
| IT Technician | `alex.staff@helpdesk.com` | `staff123` |
| Administrator | `admin@helpdesk.com` | `admin123` |

These accounts and sample tickets are seeded when the backend database is empty. The frontend also provides them in its browser-local fallback.

> **Security note:** These are public demo credentials. Use them only for local evaluation or demos. Before real people use a deployment, remove or change the demo accounts and hide the demo account buttons on the login page.

---

## Local Setup

### Prerequisites

- Node.js 18 or newer and npm
- MongoDB (optional; the backend can use its embedded local database instead)

### 1. Start the backend

In a terminal:

```bash
cd backend
npm ci
npm run dev
```

The API starts at `http://localhost:5001` and exposes a health check at `http://localhost:5001/api/health`. On startup it seeds demo users and sample tickets if the configured database is empty.

To use a MongoDB instance, create `backend/.env` and set:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/mern_helpdesk
PORT=5001
```

`PORT` is optional and defaults to `5001`. If `MONGO_URI` is omitted, the backend first tries MongoDB on the default local port and then starts a persistent embedded database in `backend/localdb/`. A configured but unreachable `MONGO_URI` is treated as an error rather than silently switching databases.

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the local backend, so no frontend environment file is required for local development. For a different API host, set `VITE_API_URL` to the API base URL, including `/api` (for example, `https://api.example.com/api`).

### Using the app

- Sign in through the Employee & IT Staff portal or the Admin portal with one of the demo accounts above.
- Employees can submit and search incidents, view ticket details, and exchange messages with IT staff.
- IT technicians can claim open incidents, re-route tickets, communicate with reporters, and record resolutions.
- Administrators can review incident analytics, provision and manage accounts, and process the enquiry mailbox.
- The header's three-line account menu is positioned at the right edge on all screen sizes; Employees and IT Technicians can use it to contact the administrator.
- If the API is unavailable, the frontend falls back to browser-local data stored in IndexedDB and localStorage. This data is local to that browser and is not shared with the backend or other users.

### Build the frontend

```bash
cd frontend
npm run build
npm run preview
```

The production bundle is written to `frontend/dist/`.

---

## API Overview

| Route | Purpose |
| :--- | :--- |
| `GET /` | Simple "API is running" message |
| `GET /api/health` | Health check (status, uptime, timestamp) |
| `/api/auth` | Sign in and company enrollment |
| `/api/tickets` | Create, list, update, and message on tickets |
| `/api/users` | User accounts |
| `/api/enquiries` | Contact administrator enquiries |
| `/api/admin` | Admin dashboard statistics and management |

Unknown routes return a JSON `404` (`Route not found: METHOD /path`).

---

## Environment Variables

### Backend (Render or `backend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGO_URI` | **Yes, in production** | MongoDB Atlas connection string. Without it the backend falls back to a temporary local database, and **data is lost on every Render restart or redeploy**. |
| `PORT` | No | Defaults to `5001` locally. Render sets this automatically (`10000`). |
| `FRONTEND_URL` | No | Extra origin allowed by CORS, for example a Vercel preview URL. |

The backend already allows `https://ithelpdesksystem.devs.surf`, `http://localhost:5173`, and `http://localhost:3000` by default. To allow another origin, either set `FRONTEND_URL` or add it to `allowedOrigins` in `backend/server.js`.

### Frontend (Vercel or `frontend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | **Yes, in production** | API base URL **including `/api`**, for example `https://it-helpdesk-api-455v.onrender.com/api`. |

Environment variables are read at build time, so **redeploy the frontend after changing `VITE_API_URL`**.

---

## Deployment Architecture

- **Frontend (Vercel + Custom Domain):** Set the project root to `frontend`, use the Vite build command `npm run build`, and publish `dist`. The SPA rewrite is in `frontend/vercel.json`. Configure `VITE_API_URL` as the deployed API base URL ending in `/api`.
- **Backend (Render):** `render.yaml` configures the backend service with `rootDir: backend`, `npm install`, `npm start`, and `/api/health` as its health check. The server binds to `0.0.0.0` on the port Render provides and shuts down gracefully on `SIGTERM` during redeploys.
- **Database (MongoDB Atlas):** Create a free cluster, allow network access from Render (for example `0.0.0.0/0`), and set the secret `MONGO_URI` in Render. The backend intentionally stops if this configured database cannot be reached.
- **Keeping the free API awake (optional):** Add an uptime monitor (for example UptimeRobot) that requests `https://it-helpdesk-api-455v.onrender.com/api/health` every 5 to 10 minutes.

---

## Troubleshooting

| Symptom | Likely cause and fix |
| :--- | :--- |
| Login page shows **"Load failed"** | The frontend cannot reach the API. Check `VITE_API_URL` points to the correct Render URL, redeploy the frontend, and allow up to a minute if the API is waking up. |
| **"Route not found: POST /auth/login"** | `VITE_API_URL` is missing `/api`. It must end in `/api`. |
| Tickets or users disappear after a restart | `MONGO_URI` is not set on Render, so the temporary local database is being used. Set it to your Atlas connection string and redeploy. |
| Browser console shows a **CORS** error | The frontend origin is not allowed. Add it to `allowedOrigins` in `backend/server.js` or set `FRONTEND_URL` in Render. |
| First request is very slow | The free Render service was asleep. Use an uptime monitor as described above. |

---

## Project Structure

```
it-helpdesk-system/
├── backend/
│   ├── config/          MongoDB connection & initial seed data
│   ├── models/          Mongoose schemas (User, Ticket, Enquiry)
│   ├── routes/          Express REST API routers
│   ├── utils/           Automated ticket classifier & SHA-256 hashing
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  Layout, BrandLogo, Modal, PieChart, StatusBadge
│   │   ├── pages/       LoginPage, EmployeePage, StaffPage, AdminPage, TicketDetailsPage
│   │   ├── api.js       REST client with IndexedDB/localdb fallback
│   │   ├── localDb.js   Browser IndexedDB storage (it_helpdesk_localdb)
│   │   └── index.css    Monochrome Obsidian theme (Plus Jakarta Sans, Space Grotesk, IBM Plex Mono)
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── render.yaml
├── LICENSE
└── README.md
```

---

## License

Released under the [MIT License](LICENSE).
