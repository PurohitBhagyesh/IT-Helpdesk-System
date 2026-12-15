# IT Helpdesk System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-ithelpdesksystem.devs.surf-2563eb?style=flat-square)](https://ithelpdesksystem.devs.surf/)
[![React](https://img.shields.io/badge/React-18-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square)](LICENSE)

A full-stack **MERN** helpdesk for reporting, triaging, and resolving IT incidents. Employees submit tickets, technicians manage the support queue, and administrators oversee tickets, accounts, and enquiries. The responsive React interface connects to an Express API backed by MongoDB.

| | Link |
| :--- | :--- |
| **Live app** | https://ithelpdesksystem.devs.surf/ |
| **API** | https://it-helpdesk-api-455v.onrender.com |
| **API health** | https://it-helpdesk-api-455v.onrender.com/api/health |
| **Source code** | https://github.com/PurohitBhagyesh/IT-Helpdesk-System |

> **Note:** The API runs on Render's free plan, which puts the server to sleep after about 15 minutes without traffic. The first request after a quiet period can take up to a minute. An uptime monitor (see [Keeping the API awake](#keeping-the-api-awake)) avoids this.

---

## Table of Contents

- [Features](#features)
- [User Roles](#user-roles)
- [Demo Accounts](#demo-accounts)
- [Architecture](#architecture)
- [Services Used](#services-used)
- [Tech Stack](#tech-stack)
- [Local Setup](#local-setup)
- [API Overview](#api-overview)
- [Environment Variables](#environment-variables)
- [Deployment Guide](#deployment-guide)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [Planned Improvements](#planned-improvements)
- [Author](#author)
- [License](#license)

---

## Features

- **Dual portal sign-in and company enrollment.** Separate sign-in for Employees and IT Staff and for Administrators, with password visibility toggles, inline validation, and an **Enroll your company** flow (organization name, department, live password strength checklist, and password confirmation).
- **Automatic ticket triage.** A keyword-based classifier assigns each ticket a category (hardware, software, network, or access), priority, and suggested troubleshooting steps.
- **Employee incident desk.** Submit tickets, search and filter by status, view details, and message technicians.
- **IT technician queue.** Filter by priority or keyword, claim open tickets, re-route with a logged reason, collaborate in the ticket thread, and close with resolution notes.
- **Ticket lifecycle and timeline.** Every incident moves through `Open`, `In progress`, and `Resolved`, with a chronological activity timeline.
- **Admin dashboard.** KPI cards, interactive SVG charts, an organization-wide ticket ledger, and account provisioning. Administrator accounts are protected from editing and deletion.
- **Admin mailbox.** Employees and technicians can contact the administrator. Marking an enquiry handled displays an in-app notification to its sender.
- **Responsive dark UI.** Charcoal surfaces, minimal blue accents, smooth transitions that respect `prefers-reduced-motion`, and a right-aligned account menu on every screen size.
- **Offline fallback.** If the API is unreachable, the frontend falls back to browser-local storage (IndexedDB mirrored to `localStorage`). This data stays in that browser and is not shared.

---

## User Roles

| Role | What they can do |
| :--- | :--- |
| **Employee** | Submit and search incidents, view ticket details, message technicians, contact the administrator |
| **IT Technician** | View and filter the queue, claim and re-route tickets, message reporters, record resolutions, contact the administrator |
| **Administrator** | View analytics, browse all tickets, create accounts, process enquiries; administrator accounts are protected from editing and deletion |

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Employee | `john.doe@company.com` | `employee123` |
| IT Technician | `alex.staff@helpdesk.com` | `staff123` |
| Administrator | `admin@helpdesk.com` | `admin123` |

Administrator accounts cannot be edited or deleted through the application.

The administrator demo account is added at startup if missing. The other demo accounts and three sample tickets are seeded when the database is empty.

> **Security warning:** These are public demo credentials. This project is a demo/starter application, not a production-ready authentication system: frontend access checks are not a substitute for server-side authorization. Do not use it with sensitive data or expose it as a production service without adding authenticated API access, server-side role checks, secure password hashing, and abuse protections.

---

## Architecture

```mermaid
flowchart LR
    U[User browser<br/>phone or desktop] -->|HTTPS| D[Custom domain<br/>ithelpdesksystem.devs.surf]
    D --> V[Vercel<br/>React frontend]
    V -->|REST /api| R[Render<br/>Node and Express API]
    R -->|Mongoose| M[(MongoDB)]
    UR[UptimeRobot] -.->|ping /api/health<br/>every 5 min| R
```

In the hosted deployment, Vercel serves the React app on the custom domain. It calls the Express REST API on Render, which stores application data in MongoDB Atlas (`Cluster0`, `helpdesk` database). An uptime monitor pings the health endpoint to reduce cold starts on Render's free plan.

![IT Helpdesk System Architecture](purohitbhagyesh-it-helpdesk-system-diagram.png)

---

## Services Used

| Service | What it does in this project |
| :--- | :--- |
| [**devs.surf**](https://devs.surf) | Free subdomain for the live app (`ithelpdesksystem.devs.surf`) |
| [**Vercel**](https://vercel.com) | Hosts the React frontend and handles the custom domain configuration |
| [**Render**](https://render.com) | Hosts the Node.js and Express backend and REST API (`npm install`, `npm start`) |
| [**MongoDB Atlas**](https://www.mongodb.com) | Stores users, tickets, and enquiries |
| [**UptimeRobot**](https://uptimerobot.com) | Pings the API health check to keep Render's free tier from going to sleep |
| [**GitHub**](https://github.com/PurohitBhagyesh/IT-Helpdesk-System) | Source control; Vercel and Render redeploy automatically on every push |

---

## Tech Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Bootstrap 5, JavaScript, React 18, React Router, Vite | Shared layout (`Layout.jsx`), responsive grids, role-based portals, SVG pie charts |
| **Backend** | Node.js, Express.js | REST APIs for auth, tickets, automated triage, users, enquiries, and analytics |
| **Database** | MongoDB, Mongoose, IndexedDB | `User`, `Ticket`, and `Enquiry` collections; browser fallback storage |

---

## Local Setup

### Prerequisites

- Node.js 18 or newer and npm
- MongoDB (optional for local development; the backend can use its embedded local database instead)

### 1. Start the backend

```bash
cd backend
npm ci
npm run dev
```

The API starts at `http://localhost:5001`; check `http://localhost:5001/api/health` to verify it is running. On startup, the administrator demo account is created if missing. The remaining demo accounts and sample tickets are seeded only when the database is empty.

To use your own MongoDB, create `backend/.env`:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/mern_helpdesk
PORT=5001
```

If `MONGO_URI` is omitted, the backend first tries MongoDB on the default local port, then starts an embedded MongoDB database in `backend/localdb/`. The embedded data is local to this checkout and is ignored by Git. A configured but unreachable `MONGO_URI` is treated as an error rather than silently switching databases.

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the local backend, so no frontend environment file is needed for local development.

### 3. Build the frontend

```bash
cd frontend
npm run build
npm run preview
```

The production bundle is written to `frontend/dist/`.

---

## API Overview

| Method and route | Purpose |
| :--- | :--- |
| `GET /` | API status message |
| `GET /api/health` | Health check with status, uptime, and timestamp |
| `POST /api/auth/login` | Sign in with email and password |
| `POST /api/auth/register` | Register an account |
| `GET /api/tickets` | List tickets; optionally filter with `?employeeId=<id>` |
| `POST /api/tickets/analyze` | Preview category, priority, and suggested solution |
| `POST /api/tickets` | Create a classified ticket |
| `GET /api/tickets/:id` | Get a ticket by database ID or ticket number |
| `PUT /api/tickets/:id/status` | Update ticket status and/or assignment |
| `POST /api/tickets/:id/reject` | Return an assigned ticket to the queue |
| `POST /api/tickets/:id/messages` | Add a message to the ticket thread |
| `POST /api/tickets/:id/resolve` | Resolve a ticket with resolution notes |
| `GET /api/users` | List accounts |
| `POST /api/users` | Create an account |
| `PUT /api/users/:id` | Update a non-administrator account |
| `DELETE /api/users/:id` | Delete a non-administrator account |
| `GET /api/enquiries` | List enquiries |
| `POST /api/enquiries` | Create an enquiry |
| `PUT /api/enquiries/:id/status` | Mark an enquiry as handled or pending |
| `GET /api/admin/stats` | Dashboard ticket totals and category/priority counts |

Unknown routes return a JSON `404`: `Route not found: METHOD /path`.

---

## Environment Variables

### Backend (Render, or `backend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGO_URI` | **Yes, in production** | MongoDB connection string. Without it the backend uses embedded local storage; on Render's ephemeral filesystem, **data is lost on restart or redeploy**. |
| `PORT` | No | Defaults to `5001` locally. Render sets this automatically. |
| `FRONTEND_URL` | No | An extra origin allowed by CORS, such as a Vercel preview URL. |

The backend already allows `https://ithelpdesksystem.devs.surf`, `http://localhost:5173`, and `http://localhost:3000`. To allow another origin, set `FRONTEND_URL` or add it to `allowedOrigins` in `backend/server.js`.

### Frontend (Vercel, or `frontend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | **Yes, in production** | API base URL **ending in `/api`**, for example `https://it-helpdesk-api-455v.onrender.com/api` |

Vite reads environment variables at build time, so **redeploy the frontend after changing `VITE_API_URL`**.

> Never commit passwords, connection strings, or `.env` files. Keep them in Render's and Vercel's environment settings, and make sure `.env` is listed in `.gitignore`.

---

## Deployment Guide

### 1. Database: MongoDB Atlas

1. Create a free cluster.
2. **Database Access:** create a database user with a strong password and only the permissions the app needs.
3. **Network Access:** allow the backend to reach Atlas. `0.0.0.0/0` allows connections from any IPv4 address; use it only if you cannot restrict access to your hosting provider's outbound IPs, and protect the database with strong credentials.
4. Copy the connection string and add a database name before the `?`:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/helpdesk?retryWrites=true&w=majority
   ```
   If the password contains special characters, URL-encode them (`@` becomes `%40`).

### 2. Backend: Render

1. Create a **Web Service** from the GitHub repository.
2. Set the root directory to `backend`, the build command to `npm install`, and the start command to `npm start`.
3. Set `/api/health` as the health check path.
4. In **Environment**, add `MONGO_URI` (from step 1). Render supplies `PORT` automatically.
5. Deploy, then confirm that `https://<your-service>.onrender.com/api/health` returns `"status":"UP"`.

The repository's `render.yaml` describes this service. Secrets such as `MONGO_URI` should be declared with `sync: false` and set in the dashboard.

### 3. Frontend: Vercel

1. Import the GitHub repository and set the root directory to `frontend`.
2. Use the Vite defaults: build command `npm run build`, output directory `dist`. The single-page-app rewrite lives in `frontend/vercel.json`.
3. Add the environment variable `VITE_API_URL` set to `https://<your-service>.onrender.com/api`.
4. Deploy.

### 4. Domain

Add your domain (for example a free `devs.surf` subdomain) under **Settings, then Domains** in Vercel, and create the DNS record Vercel shows you. If you change domains, add the new one to the backend's CORS list.

### Keeping the API awake

Render's free plan sleeps after about 15 minutes of inactivity. Create a free [UptimeRobot](https://uptimerobot.com) HTTP monitor for:

```
https://<your-service>.onrender.com/api/health
```

with a 5-minute interval. It also emails you if the API goes down.

---

## Troubleshooting

| Symptom | Likely cause and fix |
| :--- | :--- |
| Login page shows **"Load failed"** | The frontend cannot reach the API. Check that `VITE_API_URL` is the correct Render URL, redeploy the frontend, and allow up to a minute if the API is waking up. |
| **"Route not found: POST /auth/login"** | `VITE_API_URL` is missing `/api`. It must end in `/api`. |
| Tickets or users disappear after a restart | `MONGO_URI` is not set on Render, so the temporary local database is in use. Set it and redeploy. |
| Render logs show **"Startup failed"** | `MONGO_URI` is set but the database cannot be reached. Check the Atlas username and password, URL-encode special characters, and confirm Network Access allows `0.0.0.0/0` and the cluster is not paused. |
| Browser console shows a **CORS** error | The frontend origin is not allowed. Add it to `allowedOrigins` in `backend/server.js` or set `FRONTEND_URL`. |
| First request is very slow | The free Render service was asleep. Use an uptime monitor. |

---

## Project Structure

```
it-helpdesk-system/
├── backend/
│   ├── config/          MongoDB connection and seed data
│   ├── models/          Mongoose schemas (User, Ticket, Enquiry)
│   ├── routes/          Express routers (auth, tickets, users, enquiries, admin)
│   ├── utils/           Ticket classifier and SHA-256 hashing
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  Layout, BrandLogo, Modal, PieChart, StatusBadge
│   │   ├── pages/       LoginPage, EmployeePage, StaffPage, AdminPage, TicketDetailsPage
│   │   ├── api.js       REST client with IndexedDB fallback
│   │   ├── localDb.js   Browser IndexedDB storage (it_helpdesk_localdb)
│   │   └── index.css    Dark theme (Plus Jakarta Sans, Space Grotesk, IBM Plex Mono)
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── render.yaml
├── LICENSE
└── README.md
```

---

## Planned Improvements

- Email notifications when a ticket is updated or resolved
- File and screenshot attachments on tickets
- Token-based authentication with salted password hashing
- Rate limiting on sign-in and input sanitization hardening
- Ticket SLA timers and overdue highlighting
- A knowledge base with search to reduce repeat tickets
- Installable PWA support for phones

---

## Author

Built by **Bhagyesh Purohit** ([@PurohitBhagyesh](https://github.com/PurohitBhagyesh)).

---

## License

Released under the [MIT License](LICENSE).
