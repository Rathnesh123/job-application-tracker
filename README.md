# TrackHire — Job Application Tracker (MERN Stack)

A full-stack **Job and Internship Application Tracker** built with **MongoDB, Express.js, React.js, and Node.js**. Track every opportunity from initial submission to final offer through a clean, responsive dashboard with interactive statistics charts, search, multi-criteria filtering, and full CRUD management.

> Developed as part of a Software Developer Intern technical assessment to demonstrate clean MERN architecture, REST API development, Mongoose validation, centralized error handling, automated backend API testing, and responsive UI engineering.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Project Objectives](#project-objectives)
3. [Main Features](#main-features)
4. [Technology Stack](#technology-stack)
5. [Project Folder Structure](#project-folder-structure)
6. [Application Architecture](#application-architecture)
7. [Installation Instructions](#installation-instructions)
8. [Environment Configuration](#environment-configuration)
9. [Running the Application](#running-the-application)
10. [API Endpoint Documentation](#api-endpoint-documentation)
11. [Testing Instructions](#testing-instructions)
12. [Screenshots](#screenshots)
13. [Known Limitations](#known-limitations)
14. [Code0 AI Development Experience](#code0-ai-development-experience)

---

## Problem Statement

Students and job seekers frequently apply to dozens of internships and full-time roles across multiple platforms (LinkedIn, company career portals, college placement cells, referrals). Managing these applications inside scattered spreadsheets or notes quickly leads to missed interview rounds, forgotten follow-ups, duplicated applications, and poor visibility into application success rates.

## Project Objectives

- Centralize all job and internship applications in a single MongoDB-backed web application.
- Provide a clear visual dashboard tracking application stages and monthly activity.
- Enable fast company search, status filtering, job-type filtering, and date sorting.
- Implement a clean, modular, interview-friendly REST API with validation and centralized error handling.
- Deliver a responsive, accessible UI built purely with React, React Router, Axios, HTML5, and CSS3.

---

## Main Features

### Dashboard
- Clickable KPI summary cards for **Total**, **Applied**, **Shortlisted**, **Interview Scheduled**, **Selected**, and **Rejected** applications (clicking any card jumps directly to the filtered Applications list).
- **Conversion Funnel Metrics** tracking Positive Response Rate, Interview Conversion, and Offer Success Rate.
- Interactive pure-SVG **Status Breakdown Donut Chart**, **Pipeline Overview Bar Chart**, **Internship vs Full-time split**, and **Monthly Activity Bar Chart** (zero heavy third-party chart dependencies).
- Shimmer **skeleton loading states** and **Recently Added Applications** table showing the 5 latest entries.

### Full CRUD Application Management
- **Create** applications with company name, job role, job type (`Internship` / `Full-time`), location, application date, status, job description, application link, and personal notes.
- **Read** all applications in either a **Table view** or responsive **Card Grid view**, or inspect full details on a dedicated print-friendly detail page.
- **Update** any field from the Edit page or quickly update status inline from the Applications table/cards.
- **Delete** applications with an accessible confirmation modal preventing accidental removal.
- **Export to CSV** (RFC 4180 escaped, Excel-compatible UTF-8 BOM) for the currently filtered applications.

### Search, Filtering & Sorting
- Debounced search by **company name** (case-insensitive, regex-escaped on backend) with `/` keyboard shortcut.
- Filter by **status** (`Applied`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`).
- Filter by **job type** (`Internship`, `Full-time`).
- Sort by **application date** (newest first / oldest first).
- URL query parameter synchronization (bookmarkable/shareable filtered views) and dismissible **active filter chips**.

### ATS Score Analyzer
- Compare your resume text (or uploaded `.txt` / `.md` file) against **any saved application's Job Description** or pasted JD.
- Pure-JS deterministic scoring across **Required Technical Skills (35%)**, **Overall Keyword Match (50%)**, and **Resume Impact & Hygiene (15%)**.
- Displays animated score ring, **Matched vs. Missing** keyword chips, hygiene checklist (email, phone, GitHub/LinkedIn, metrics, action verbs, word count), and actionable tailoring suggestions.
- Save the computed ATS score directly to MongoDB on the application (`atsScore` field), displayed on the Application Details page.

### Assignments & Interview Prep Tracker
- Dedicated full-stack MERN CRUD module (`/api/assignments`) for online assessments, take-home coding tasks, system design notes, resume tailoring, and interview prep.
- Link assignments to saved job applications, track **Priority** (`High` / `Medium` / `Low`), **Status** (`Pending` / `In Progress` / `Submitted` / `Reviewed`), due dates with automatic **Overdue** highlights, and submission links.

### UX & Reliability
- Responsive sidebar navigation with mobile slide-over drawer and **live MongoDB/API health indicator** (`GET /api/health`).
- Custom SVG brand favicon (`public/favicon.svg`) and print-friendly Application Details summary.
- Client-side **and** server-side validation with clear inline field errors.
- Skeleton loaders, friendly empty states, error banners with retry actions, and auto-dismissing toast notifications.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React.js 18, JavaScript (ES6+), HTML5, CSS3, React Router DOM 6, Axios, Vite |
| **Backend** | Node.js (18+), Express.js 4, CORS, dotenv |
| **Database** | MongoDB, Mongoose 8 |
| **Testing** | Node.js built-in test runner (`node:test` & `node:assert`) |
| **Dev Tools** | Visual Studio Code, Git & GitHub, Nodemon, Code0 AI extension |

---

## Project Folder Structure

```text
job-application-tracker/
├── backend/
│   ├── config/
│   │   └── db.js                      # Mongoose MongoDB connection logic
│   ├── controllers/
│   │   └── applicationController.js   # CRUD, search/filter/sort & stats handlers
│   ├── middleware/
│   │   ├── errorMiddleware.js         # 404 handler, DB guard & centralized error handler
│   │   └── validateApplication.js     # ObjectId & request payload validation
│   ├── models/
│   │   └── Application.js             # Mongoose schema, enums, URL validator & timestamps
│   ├── routes/
│   │   └── applicationRoutes.js       # Express Router endpoints
│   ├── scripts/
│   │   └── seed.js                    # Optional sample data seeder
│   ├── tests/
│   │   └── application.api.test.js    # Automated REST API tests
│   ├── .env.example                   # Environment variable template
│   ├── package.json
│   └── server.js                      # Express app setup & server entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationForm.jsx    # Shared Create/Edit form with validation
│   │   │   ├── ApplicationTable.jsx   # Responsive table with inline status updates
│   │   │   ├── ConfirmModal.jsx       # Delete confirmation dialog
│   │   │   ├── FilterBar.jsx          # Search, status/type filters & date sort
│   │   │   ├── Icons.jsx              # Lightweight inline SVG icons
│   │   │   ├── LoadingSpinner.jsx     # Reusable loading indicator
│   │   │   ├── Sidebar.jsx            # Persistent sidebar & mobile drawer
│   │   │   ├── StatCard.jsx           # Reusable dashboard KPI card
│   │   │   ├── StatusBadge.jsx        # Status & job type pills
│   │   │   ├── StatusCharts.jsx       # Donut, pipeline bar & monthly SVG charts
│   │   │   └── Toast.jsx              # Notification toast system
│   │   ├── pages/
│   │   │   ├── AddApplication.jsx
│   │   │   ├── ApplicationDetails.jsx
│   │   │   ├── Applications.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EditApplication.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   └── api.js                 # Axios client & centralized error normalizer
│   │   ├── styles/
│   │   │   ├── components.css         # Component & responsive styles
│   │   │   └── global.css             # Design tokens, base reset & layout
│   │   ├── utils/
│   │   │   └── constants.js           # Status metadata & date formatters
│   │   ├── App.jsx                    # Routes, layout shell & toast state
│   │   └── main.jsx                   # React DOM entry point
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Application Architecture

```text
┌─────────────────────────┐       HTTP / JSON (Axios)       ┌─────────────────────────┐
│     React Frontend      │  ◄───────────────────────────►  │   Express.js REST API   │
│  (localhost:5173)       │                                 │  (localhost:5000/api)   │
│  • React Router DOM     │                                 │  • Routes & Middleware  │
│  • Reusable Components  │                                 │  • Controllers          │
│  • SVG Charts & Forms   │                                 │  • Centralized Errors   │
└─────────────────────────┘                                 └────────────┬────────────┘
                                                                         │ Mongoose ODM
                                                                         ▼
                                                            ┌─────────────────────────┐
                                                            │        MongoDB          │
                                                            │   applications coll.    │
                                                            └─────────────────────────┘
```

1. **Client Layer (`frontend/`)** sends REST requests through `src/services/api.js` using Axios and renders normalized error/success states.
2. **Routing & Middleware (`backend/routes/` + `backend/middleware/`)** validates MongoDB ObjectIds, checks request payloads, verifies DB connectivity, and forwards unexpected errors to `errorHandler`.
3. **Controller Layer (`backend/controllers/`)** executes business logic such as regex-escaped company search, filtering, sorting, and aggregation pipelines for dashboard charts.
4. **Model Layer (`backend/models/Application.js`)** enforces schema types, enum constraints, URL format validation, indexes, and automatic `createdAt` / `updatedAt` timestamps.

---

## Installation Instructions

### Prerequisites
- **Node.js** `v18.0.0` or higher ([nodejs.org](https://nodejs.org/))
- **npm** (included with Node.js)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd job-application-tracker
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

---

## Environment Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and update values as needed:

```bash
cp backend/.env.example backend/.env
```
*(On Windows PowerShell: `Copy-Item backend\.env.example backend\.env`)*

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/job_application_tracker
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`) — optional
Copy `frontend/.env.example` to `frontend/.env` if your backend runs on a custom host/port:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files to GitHub. The root `.gitignore` ignores all `.env` files automatically.

---

## Running the Application

Open **two terminals** inside `job-application-tracker/`:

### Terminal 1 — Start the Backend API
```bash
cd backend
npm run dev
```
*(Runs on `http://localhost:5000` with auto-reload via nodemon. Use `npm start` for standard Node execution.)*

Optional — seed 8 sample applications for quick exploration:
```bash
npm run seed
```
*(To wipe and re-seed sample data: `npm run seed -- --reset`)*

### Terminal 2 — Start the Frontend
```bash
cd frontend
npm run dev
```
*(Opens `http://localhost:5173` in your browser.)*

### Quick Health Verification
Visit `http://localhost:5000/api/health` in your browser. You should see:
```json
{
  "success": true,
  "status": "ok",
  "database": "connected",
  "timestamp": "..."
}
```

---

## API Endpoint Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Success Code |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check API & MongoDB connection status | `200 OK` |
| `GET` | `/api/applications` | Fetch all applications (supports query filters) | `200 OK` |
| `GET` | `/api/applications/stats` | Aggregated counts, job type split, monthly trend & recent 5 | `200 OK` |
| `GET` | `/api/applications/:id` | Fetch a single application by MongoDB ObjectId | `200 OK` |
| `POST` | `/api/applications` | Create a new job application | `201 Created` |
| `PUT` | `/api/applications/:id` | Update full or partial application fields | `200 OK` |
| `DELETE` | `/api/applications/:id` | Delete an application by ID | `200 OK` |
| `GET` | `/api/assignments` | Fetch all assignments (supports search, status, priority, category) | `200 OK` |
| `GET` | `/api/assignments/:id` | Fetch a single assignment by MongoDB ObjectId | `200 OK` |
| `POST` | `/api/assignments` | Create a new assignment or prep task | `201 Created` |
| `PUT` | `/api/assignments/:id` | Update assignment details or status | `200 OK` |
| `DELETE` | `/api/assignments/:id` | Delete an assignment by ID | `200 OK` |

### Supported Query Parameters for `GET /api/applications`
- `search`: Case-insensitive partial match on `companyName` (e.g., `?search=google`)
- `status`: `Applied`, `Shortlisted`, `Interview Scheduled`, `Selected`, or `Rejected`
- `jobType`: `Internship` or `Full-time`
- `sortBy`: `date_desc` (default, newest first) or `date_asc` (oldest first)

### Example `POST /api/applications` Request Body
```json
{
  "companyName": "Google",
  "jobRole": "Software Engineering Intern",
  "jobType": "Internship",
  "location": "Bengaluru, India",
  "applicationDate": "2026-12-15",
  "status": "Applied",
  "jobDescription": "Build scalable web services and tools.",
  "applicationLink": "https://careers.google.com",
  "notes": "Referred by college alumni."
}
```

### Error Responses
| HTTP Status | Scenario |
| --- | --- |
| `400 Bad Request` | Missing/invalid fields, invalid enum value, invalid URL, malformed JSON, or invalid MongoDB ObjectId |
| `404 Not Found` | Application ID does not exist or unknown API route |
| `503 Service Unavailable` | MongoDB is disconnected or unreachable |
| `500 Internal Server Error` | Unexpected server error (handled cleanly without crashing the app) |

---

## Testing Instructions

### Automated Backend API Tests
Run the included test suite (uses Node's built-in `node:test` runner — no extra installs required):

```bash
cd backend
npm test
```

What the suite verifies:
- Health check endpoint (`GET /api/health`)
- Unknown route `404` JSON response
- Invalid MongoDB ObjectId `400` responses for `GET`, `PUT`, `DELETE`
- Missing required fields, invalid enums, and invalid URLs returning `400` with field-level errors
- Malformed JSON body returning `400`
- Full `POST` → `GET` → Search/Filter → `GET /stats` → `PUT` → `DELETE` → `404` CRUD lifecycle (runs automatically when MongoDB is reachable and cleans up its test record afterward)

### Manual End-to-End Testing Checklist
- [ ] Add a new application and confirm it appears on both **Applications** and **Dashboard**.
- [ ] Try submitting an empty form and verify inline validation errors appear.
- [ ] Enter an invalid URL (e.g., `my-link`) and verify client + server validation rejects it.
- [ ] Edit an application and confirm changes persist after refreshing the browser.
- [ ] Update status inline from the Applications table and check Dashboard chart updates.
- [ ] Search by partial company name, filter by status & job type, and toggle date sorting.
- [ ] Delete an application and confirm the confirmation modal appears before deletion.
- [ ] Stop MongoDB and verify the API responds gracefully with `503` and the UI shows a readable error banner with a Retry button.

---

## Screenshots

> *Add screenshots after running the app locally and capturing your browser views.*

| Dashboard | Applications List | Add / Edit Form | Application Details |
| --- | --- | --- | --- |
| ![Dashboard](<img width="1917" height="927" alt="image" src="https://github.com/user-attachments/assets/ecbe9293-888c-470c-913d-23b80d4495bb" />
) | ![ATS Analyzer](<img width="1916" height="928" alt="image" src="https://github.com/user-attachments/assets/513053c0-2e8d-487b-b8c8-c776cc74abec" />
) | ![Form](<img width="1916" height="927" alt="image" src="https://github.com/user-attachments/assets/ffcb0775-b98d-4a2f-822c-a8457abdde86" />
) | ![Assinments](<img width="1917" height="927" alt="image" src="https://github.com/user-attachments/assets/e956e09b-fd48-4960-ba6a-76ced38df415" />
) |

---

## Known Limitations

- **Single-user mode:** Authentication/login (JWT) is intentionally omitted to keep the architecture focused on core MERN CRUD assessment goals.
- **No file attachments:** Resume PDF uploads are not included in this version.
- **No email/calendar reminders:** Interview date alerts are tracked manually in the notes section.
- **No server-side pagination:** Suitable for typical student application lists (dozens to a few hundred entries); pagination can be added if lists grow large.

---

## Code0 AI Development Experience

> **Template — fill this section in only with real activities you perform using the Code0 AI extension in VS Code.** Do not include fabricated entries.

Document 3–5 actual development activities below:

### Activity 1: [Replace with short task title]
1. **Task performed:** _Describe what you were building, debugging, or refactoring._
2. **How Code0 assisted:** _Explain what prompt/action you used and what Code0 suggested or generated._
3. **What I independently verified:** _Explain how you reviewed, tested, or modified the output (e.g., browser check, Postman, unit test, code review)._
4. **Final result:** _Describe the working outcome and anything you learned._

### Activity 2: [Replace with short task title]
1. **Task performed:** _..._
2. **How Code0 assisted:** _..._
3. **What I independently verified:** _..._
4. **Final result:** _..._

### Activity 3: [Replace with short task title]
1. **Task performed:** _..._
2. **How Code0 assisted:** _..._
3. **What I independently verified:** _..._
4. **Final result:** _..._
