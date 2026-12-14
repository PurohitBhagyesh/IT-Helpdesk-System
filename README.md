# AI-Based IT Support & Helpdesk System

A minimal, full-stack **MERN** IT incident intake, rule-based triage, and ticket management platform built with **HTML5**, **CSS3**, **Bootstrap 5**, **JavaScript**, **React.js**, **Node.js**, **Express.js**, and **MongoDB**.

Live Frontend: https://aiithelpdesksystem.devs.surf/ (Vercel: https://ai-it-helpdesk-mern.vercel.app/)  
Backend API: https://ai-it-helpdesk-api.onrender.com/api/health

---

## Tech Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Bootstrap 5, JavaScript, React 18, React Router | Master Page layout (`Layout.jsx`), responsive grid, role-based dashboards |
| **Backend** | Node.js, Express.js | REST APIs for auth, ticket lifecycle, lexical triage, users, enquiries, stats |
| **Database** | MongoDB, Mongoose ODM | `User`, `Ticket`, and `Enquiry` schemas (`MONGO_URI` or embedded `MongoMemoryServer`) |

---

## Core Features

- **Employee Workspace:** Submit IT issues with live rule-based classification (`NETWORK`, `HARDWARE`, `SOFTWARE`, `ACCESS`), priority scoring, and troubleshooting steps.
- **IT Technician Queue:** Claim unassigned tickets (`IN_PROGRESS`), re-route back to the queue with a logged note, reply in the ticket thread, and close with resolution notes (`RESOLVED`).
- **Administrator Console:** Monitor ticket statistics and category/priority distribution, manage users (`EMPLOYEE`, `IT_STAFF`, `ADMIN`), and resolve incoming enquiries.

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

## Deployment (Render + MongoDB Atlas + Vercel)

- **Backend + Database (Render + MongoDB Atlas):** Configured in `render.yaml` (`rootDir: backend`, `npm start`). Set `MONGO_URI` to your MongoDB Atlas connection string.
- **Frontend (Vercel):** Set **Root Directory** to `frontend` (Vite preset, `npm run build`, output `dist`, SPA rewrite in `frontend/vercel.json`) and set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.

---

## Project Structure

```
ai-it-helpdesk-system/
├── backend/
│   ├── config/          MongoDB connection & initial seed data
│   ├── models/          Mongoose schemas (User, Ticket, Enquiry)
│   ├── routes/          Express REST API routers
│   ├── utils/           Lexical AI classifier & SHA-256 hashing
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  Master Page layout & status badges
│   │   ├── pages/       Login, Employee, Staff, Admin, Ticket Details
│   │   ├── api.js       REST client with demo fallback
│   │   └── index.css    Dark Graphite theme over Bootstrap 5
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── render.yaml
└── README.md
```
