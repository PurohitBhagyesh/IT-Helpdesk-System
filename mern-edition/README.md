# AI-Based IT Support & Helpdesk System (MERN Stack)

A minimal full-stack **MERN** IT incident intake, rule-based triage, and ticket tracking application built for the **GTU Diploma 5th Semester Skill-Based Training (`DI05000011`)** assessment.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **MongoDB** | Mongoose ODM (`User`, `Ticket`, `Enquiry` schemas) | Persistent storage (`MONGO_URI` in production, embedded `MongoMemoryServer` locally when `mongod` is absent) |
| **Express.js** | REST API (`auth`, `tickets`, `users`, `enquiries`, `admin`) | Routing, validation, JSON responses, CORS |
| **React.js + Bootstrap 5** | Vite + React 18 + `react-router-dom` + Bootstrap 5 Grid | Master Page (`Layout.jsx` + `<Outlet />`), responsive role dashboards, Dark Graphite UI |
| **Node.js** | Express HTTP runtime + `crypto` SHA-256 + lexical classifier | Server execution, password hashing, rule-based category/priority triage |

---

## Features

- **Employee Workspace:** Submit IT incidents with live rule-based classification (`NETWORK`, `HARDWARE`, `SOFTWARE`, `ACCESS`), priority scoring, and suggested troubleshooting steps.
- **IT Technician Queue:** Claim unassigned tickets (`IN_PROGRESS`), re-route back to the queue with a logged note, reply in the ticket thread, and close with resolution notes (`RESOLVED`).
- **Administrator Console:** View ticket analytics and category/priority distribution, create/edit/delete user accounts (`EMPLOYEE`, `IT_STAFF`, `ADMIN`), and resolve incoming enquiries.
- **Static Demo Fallback:** When the frontend is deployed statically on GitHub Pages or Vercel without a live API attached, `src/api.js` falls back to seeded `localStorage` data automatically.

---

## Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Employee | `john.doe@company.com` | `employee123` |
| IT Technician | `alex.staff@helpdesk.com` | `staff123` |
| Administrator | `admin@helpdesk.com` | `admin123` |

---

## Local Development

### 1. Start Backend (`http://localhost:5001`)
```bash
cd backend
npm install
npm start
```

### 2. Start Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

---

## Deployment

- **GitHub Pages (Frontend):** Included in `.github/workflows/deploy-pages.yml` (builds `frontend/dist` on push to `main`).
- **Vercel (Frontend):** Root directory `frontend`, framework `Vite`, output `dist` (`frontend/vercel.json` included). Set `VITE_API_URL` if pointing to a live backend.
- **Render (Backend):** Blueprint in `render.yaml` (`rootDir: backend`, `npm start`) with `MONGO_URI` pointing to a MongoDB Atlas cluster.

---

## Repository Structure

```
mern-helpdesk-sbt/
├── backend/
│   ├── config/          MongoDB connection & seed data
│   ├── models/          Mongoose schemas (User, Ticket, Enquiry)
│   ├── routes/          Express REST API routers
│   ├── utils/           Lexical AI classifier & SHA-256 helper
│   └── server.js        Express entry point
├── frontend/
│   ├── src/
│   │   ├── components/  Master Page layout & status badges
│   │   ├── pages/       Login, Employee, Staff, Admin, Ticket Details
│   │   ├── api.js       REST client with static demo fallback
│   │   └── index.css    Dark Graphite design tokens over Bootstrap 5
│   └── vite.config.js   Vite config (relative base & API proxy)
├── .github/workflows/   GitHub Pages auto-deploy workflow
└── render.yaml          Render backend blueprint
```
