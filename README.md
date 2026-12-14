# AI-Based IT Support & Helpdesk System

A web-based IT incident intake, rule-based triage, and ticket management platform available in two editions inside this repository:

1. **Spring Boot 3 (Java 17) + Vanilla HTML/CSS/JS** (root `backend/` & `frontend/`) — Minor Project (`DI05000341`)
2. **MERN Stack (MongoDB, Express.js, React 18, Node.js, Bootstrap 5)** (`mern-edition/`) — Skill-Based Training (`DI05000011`)

Live Minor Project Frontend (GitHub Pages): https://purohitbhagyesh.github.io/ai-it-helpdesk-system/  
Live MERN Stack Frontend (Vercel): https://ai-it-helpdesk-mern.vercel.app/

---

## Overview

Employees submit hardware, network, software, and access issues through one portal. A server-side lexical rule engine classifies the category (`NETWORK`, `HARDWARE`, `SOFTWARE`, `ACCESS`), recommends a priority (`LOW`, `MEDIUM`, `HIGH`), and suggests initial troubleshooting steps before an IT technician claims and resolves the ticket.

### Core Features

- **Role-Based Workspaces:** Dedicated views for **Employees** (`employee-dashboard.html`), **IT Technicians** (`staff-dashboard.html`), **Administrators** (`admin-dashboard.html`), and **Incident Threads** (`ticket-details.html`).
- **Rule-Based AI Triage:** Real-time classification and troubleshooting advice via `POST /api/tickets/analyze` (`KeywordClassifier` + `SolutionAdvisor`).
- **Ticket Lifecycle Management:** Claim tickets (`IN_PROGRESS`), decline/re-route back to the queue with a logged note (`OPEN`), exchange messages, and close with resolution notes (`RESOLVED` / `CLOSED`).
- **Admin Governance & Analytics:** Incident counts, category/priority breakdown, user account provisioning and inline editing (`EMPLOYEE`, `IT_STAFF`, `ADMIN`), and an administrator enquiry mailbox.
- **Organization Onboarding:** Multi-step organization registration and 6-digit verification flow (`EnterpriseController`).
- **Dynamic API Endpoint & Static Fallback:** Supports connecting the GitHub Pages frontend to a live backend (`http://localhost:8080/api`, Render, Railway, or Cloudflare Tunnel) and includes a `localStorage` demo fallback for static previews.

---

## System Architecture

```
Client (HTML5 / CSS3 / Modular ES6+ JS)
        |
        |  HTTP / JSON (REST API)
        v
Spring Boot 3 Backend (Java 17)
  ├── Controllers   Auth, Ticket, User, Enquiry, Enterprise, Admin, Health
  ├── Services      Business logic, AI lexical triage, input sanitization
  ├── Security      SHA-256 password hashing, IP rate limiter, XSS filter, security headers
  └── Repositories  Spring Data JPA (H2 in-memory dev / MySQL 8 production)
```

---

## Default Demo Accounts

| Role | Email | Password | Dashboard |
| :--- | :--- | :--- | :--- |
| Administrator | `admin@helpdesk.com` | `admin123` | `admin-dashboard.html` |
| IT Technician | `alex.staff@helpdesk.com` | `staff123` | `staff-dashboard.html` |
| IT Technician | `sarah.staff@helpdesk.com` | `staff123` | `staff-dashboard.html` |
| Employee | `john.doe@company.com` | `employee123` | `employee-dashboard.html` |
| Employee | `emily.davis@company.com` | `employee123` | `employee-dashboard.html` |

---

## Local Setup

### 1. Run Backend (Spring Boot 3)
```bash
cd backend
./mvnw spring-boot:run
```
- API Base URL: `http://localhost:8080/api`
- H2 Console: `http://localhost:8080/h2-console` (`jdbc:h2:mem:helpdeskdb`, user `sa`, blank password)

### 2. Run Frontend
```bash
cd frontend
python3 -m http.server 3000
```
- Open `http://localhost:3000/index.html`

### 3. Run Backend Tests
```bash
cd backend
./mvnw test
```

### 4. Docker Compose (Optional)
```bash
docker compose up --build -d
```

---

## REST API Endpoints

- **Auth & Onboarding:** `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/enterprise/register`, `POST /api/enterprise/verify`, `POST /api/enterprise/provision-initial-team`
- **Tickets & Triage:** `POST /api/tickets/analyze`, `GET /api/tickets`, `GET /api/tickets/{id}`, `POST /api/tickets`, `PUT /api/tickets/{id}/status`, `POST /api/tickets/{id}/assign`, `POST /api/tickets/{id}/reject`, `POST /api/tickets/{id}/messages`, `POST /api/tickets/{id}/resolve`
- **Users & Admin:** `GET /api/users`, `POST /api/users`, `PUT /api/users/{id}`, `PUT /api/users/{id}/password`, `DELETE /api/users/{id}`, `GET /api/admin/stats`
- **Enquiries:** `GET /api/enquiries`, `POST /api/enquiries`, `PUT /api/enquiries/{id}/status`

---

## Repository Structure

```
ai-it-helpdesk-system/
├── backend/                  Spring Boot 3 API, JPA models, AI classifier, tests
├── frontend/                 HTML pages, Dark Graphite CSS, modular JS controllers
├── mern-edition/             Full-stack MERN edition (MongoDB, Express, React + Vite + Bootstrap 5)
├── database/                 MySQL DDL schema and seed script
├── .github/workflows/        GitHub Actions workflow for GitHub Pages
├── ARCHITECTURE.md           System design and ER model
├── PRD.md                    Product requirements document
├── DEPLOYMENT.md             Cloud deployment notes
├── render.yaml               Render backend blueprint (MERN Node/Express + MongoDB)
└── docker-compose.yml        Full-stack container setup
```

## License

MIT License
