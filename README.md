# IT Helpdesk System

A minimal, full-stack **MERN** IT incident intake, automated triage, and ticket management platform built with **HTML5**, **CSS3**, **Bootstrap 5**, **JavaScript**, **React.js**, **Node.js**, **Express.js**, and **MongoDB**.

- **Live App:** https://aiithelpdesksystem.devs.surf/
- **API Health:** https://ai-it-helpdesk-api.onrender.com/api/health

---

## Tech Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Bootstrap 5, JavaScript, React 18, React Router | Master Page layout (`Layout.jsx`), responsive grids, role-based portals, SVG pie charts |
| **Backend** | Node.js, Express.js | REST APIs for auth, tickets, automated triage, users, enquiries, analytics stats |
| **Database** | MongoDB, Mongoose ODM | `User`, `Ticket`, and `Enquiry` collections (`MONGO_URI` or embedded `MongoMemoryServer`) |

---

## Core Features

- **Dual Portal Authentication & Company Enrollment:**
  - **Employees Portal:** Dedicated sign-in for Employees and IT Technicians.
  - **Administrator Portal:** Dedicated admin sign-in plus **Enroll your company** onboarding with username, organization name, department selector, and password strength validation (minimum 8 characters, at least 1 uppercase and 1 lowercase letter).
- **Employee Incident Desk:** Report IT issues cleanly with summary, desk/contact info, and description; backend triage assigns category (`NETWORK`, `HARDWARE`, `SOFTWARE`, `ACCESS`) and priority, and employees track live status and replies.
- **IT Technician Support Queue:** Claim unassigned tickets (`IN_PROGRESS`), decline or re-route back to the queue with a logged system reason, collaborate in the ticket thread, and close with final resolution notes (`RESOLVED`).
- **Administrator Console:** Monitor KPI cards alongside interactive **SVG Pie Charts** for **Incidents by category** and **Priority breakdown**, inspect the organization ticket ledger, provision/edit/delete user accounts, and resolve incoming mailbox enquiries.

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
ai-it-helpdesk-system/
├── backend/
│   ├── config/          MongoDB connection & initial seed data
│   ├── models/          Mongoose schemas (User, Ticket, Enquiry)
│   ├── routes/          Express REST API routers
│   ├── utils/           Automated ticket classifier & SHA-256 hashing
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  Layout, BrandLogo, Modal, PieChart, SystemScene3D, StatusBadge
│   │   ├── pages/       LoginPage, EmployeePage, StaffPage, AdminPage, TicketDetailsPage
│   │   ├── api.js       REST client with local fallback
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
