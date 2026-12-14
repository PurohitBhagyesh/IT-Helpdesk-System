# IT Helpdesk System

A minimal, full-stack **MERN** IT incident intake, automated triage, and ticket management platform built with **HTML5**, **CSS3**, **Bootstrap 5**, **JavaScript**, **React.js**, **Node.js**, **Express.js**, and **MongoDB**.

- **Live App:** https://ithelpdesksystem.devs.surf/
- **API Health:** https://it-helpdesk-api.onrender.com/api/health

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
- **Monochrome Obsidian UI:** Pure dark charcoal/obsidian surfaces with minimal blue focus/active states, red required-field indicators, dot-free badges/timelines, and smooth GPU-accelerated page and tab transitions (`prefers-reduced-motion` aware).
- **Employee Incident Desk:** Submit hardware, software, network, or access tickets with search and status filters; rule-based keyword triage assigns category, priority, and initial troubleshooting steps automatically.
- **IT Technician Support Queue:** Filter incoming and assigned queues by priority or keyword, claim open tickets (`IN_PROGRESS`), re-route with logged system reasons, collaborate in the ticket thread, and close with final resolution notes (`RESOLVED`).
- **Ticket Lifecycle & Activity Timeline:** Track every incident across a 3-stage lifecycle (`Open` → `In progress` → `Resolved`) with chronological activity events and direct messaging.
- **Administrator Console & Mailbox:** Monitor KPI cards alongside interactive monochrome **SVG Pie Charts** for **Incidents by category** and **Priority breakdown**, filter the organization ticket ledger, provision/edit/delete user accounts, view full **Contact administrator** enquiries, and mark them (`Marked`), notifying the Employee or IT Technician on their workspace.
- **Persistent LocalDB Fallback:** Stores users, tickets, messages, and enquiries in browser **IndexedDB** (`it_helpdesk_localdb`, mirrored to `localStorage`) when offline, and persists embedded MongoDB data to `backend/localdb/` on local server runs.

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Employee | `john.doe@company.com` | `employee123` |
| IT Technician | `alex.staff@helpdesk.com` | `staff123` |
| Administrator | `admin@helpdesk.com` | `admin123` |

---

## Local Setup

### 1. Backend (`http://localhost:5001`)
```bash
cd backend
npm install
npm start
```

### 2. Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

---

## Deployment Architecture

- **Frontend (Vercel + Custom Domain):** Root Directory set to `frontend` (Vite preset, `npm run build`, output `dist`, SPA rewrite in `frontend/vercel.json`) with `VITE_API_URL` pointing to Render.
- **Backend + Database (Render + MongoDB Atlas):** Defined in `render.yaml` (`rootDir: backend`, `npm start`) connected to MongoDB Atlas (`MONGO_URI`) and monitored via UptimeRobot (`/api/health`).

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
