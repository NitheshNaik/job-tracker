# Trackr — Job Tracker

A MERN-stack application for tracking job applications. Manage your application pipeline (**applied**, **interviewing**, **offered**, **rejected**), set follow-up reminders, and view analytics like response and rejection rates.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Axios
- **Backend**: Node.js, Express, Mongoose
- **Database**: MongoDB (Atlas)
- **Auth**: JWT + bcrypt password hashing

---

## Repository Structure

```text
├── backend/                  # Express REST API
│   └── src/
│       ├── server.js         # Entry point: middleware, CORS, routes, DB connect
│       ├── config/           # MongoDB connection
│       ├── controllers/      # authController, jobController
│       ├── middleware/       # JWT auth middleware (protect)
│       ├── models/           # User, JobApplication schemas
│       └── routes/           # authRoutes, jobRoutes
└── frontend/                 # React SPA (Vite)
    └── src/
        ├── App.jsx           # Routing, route guards, app shell
        ├── pages/            # Landing, Dashboard, JobList, JobForm (add + edit), auth pages
        ├── components/       # BottomNav and shared UI
        ├── context/          # AuthContext, ToastContext
        ├── hooks/            # Data loading, entrance motion
        └── lib/              # Shared statuses, colours, date helpers
```

---

## Getting Started

### Prerequisites
- **Node.js**: v20+
- **Database**: A MongoDB Atlas connection string

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # fill in values
npm run dev            # nodemon on http://localhost:5000
```

#### `backend/.env` Variables

| Variable | Description |
| :--- | :--- |
| `PORT` | Server port (default `5000`) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `FRONTEND_URL` | Your frontend's URL. The only non-localhost origin allowed by CORS, and the base for password reset links |
| `JWT_SECRET` | Token signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g., `7d`) |
| `SMTP_HOST` | SMTP server host for reset emails (optional in dev) |
| `SMTP_PORT` | SMTP port, e.g., `587` (optional in dev) |
| `SMTP_USER` | SMTP username (optional in dev) |
| `SMTP_PASS` | SMTP password (optional in dev) |
| `EMAIL_FROM` | Sender address for reset emails (optional in dev) |

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL
npm run dev            # Vite dev server on http://localhost:5173
```

#### `frontend/.env` Variables

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend base URL, e.g., `http://localhost:5000/api` |

---

## API Endpoints

**Base URL:** `/api`

### Auth (`/api/auth`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/register` | Create account |
| `POST` | `/login` | Authenticate, returns JWT (failed attempts rate-limited) |
| `POST` | `/forgot-password` | Request password reset link (rate-limited) |
| `POST` | `/reset-password/:token` | Reset password with valid single-use token |
| `GET` | `/me` | Revalidate token (protected) |

### Jobs (`/api/jobs`)
*All endpoints require `Authorization: Bearer <token>`*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/` | Create a job application |
| `GET` | `/` | List jobs (`?status=`, `?source=`, `?sort=` filters) |
| `GET` | `/stats` | Aggregated dashboard statistics |
| `GET` | `/:id` | Get one job application |
| `PUT` | `/:id` | Update a job application |
| `DELETE` | `/:id` | Delete a job application |

---

## Available Scripts

| Location | Command | Action |
| :--- | :--- | :--- |
| `backend` | `npm run dev` | Start with nodemon |
| `backend` | `npm start` | Production start |
| `frontend` | `npm run dev` | Vite dev server |
| `frontend` | `npm run build` | Production build to `dist/` |
| `frontend` | `npm run lint` | Lint with oxlint |
| `frontend` | `npm run preview` | Preview production build |

---

## Deployment

- **Backend (Render)**: Create a Web Service with the root directory set to `backend`. Use `npm install` as the build command and `npm start` as the start command. Add all required backend environment variables.
- **Frontend (Vercel)**: Set the root directory to `frontend`, build command to `npm run build`, and output directory to `dist`. Set `VITE_API_URL` to your deployed backend URL + `/api`. `vercel.json` sends every path to `index.html` so refreshes and emailed reset links work.