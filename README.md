# TaskFlow — Task Management System

A full-stack task management application built for the Koncepthive Full Stack Web
Developer Intern technical assessment. Users log in with a fixed demo account and
create, update, search, filter, and sort their daily tasks from a dashboard.

> **Note on timing:** this submission was completed after the stated deadline
> (23 July, 11:59pm). It's included as a complete reference implementation
> regardless — happy to walk through any part of it.

## Project Overview

- **Frontend**: React 18 + TypeScript (Vite), talks to the API over REST with a
  JWT stored client-side.
- **Backend**: Node.js + Express + TypeScript REST API, PostgreSQL via `pg`.
- **Auth**: Stateless JWT. No registration — a single seeded admin account is used,
  per the assessment brief.
- **Database**: Two tables, `users` and `tasks`, with a foreign key from tasks to
  their owning user.

## Technology Stack

| Layer      | Choice                                  |
|------------|------------------------------------------|
| Frontend   | React 18, TypeScript, Vite, React Router, Axios |
| Backend    | Node.js, Express, TypeScript            |
| Database   | PostgreSQL                              |
| Auth       | JWT (jsonwebtoken) + bcryptjs for password hashing |

## Project Structure

```
project/
├── backend/           # Express + TypeScript API
│   ├── src/
│   │   ├── config/        # Database connection
│   │   ├── controllers/   # Route handlers (auth, tasks)
│   │   ├── middleware/    # Auth guard, error handling
│   │   ├── routes/        # Express routers
│   │   ├── types/         # Shared TypeScript types
│   │   ├── utils/         # AppError, validators, seed script
│   │   ├── app.ts         # Express app setup
│   │   └── server.ts      # Entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/           # React + TypeScript SPA
│   ├── src/
│   │   ├── components/    # Navbar, TaskCard, TaskForm, TaskList, etc.
│   │   ├── context/       # AuthContext
│   │   ├── pages/         # LoginPage, DashboardPage
│   │   ├── services/      # Axios client
│   │   ├── types/         # Shared TypeScript types
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css      # Design system / global styles
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── database/
│   ├── schema.sql      # Table definitions (run this first)
│   └── seed.sql        # Optional sample tasks (run after seeding the admin user)
└── README.md
```

## Prerequisites

- Node.js 18+
- npm 9+
- PostgreSQL 14+ (running locally, or a connection string to a hosted instance)

## Database Setup

1. Create a database:
   ```bash
   createdb task_manager
   ```
2. Run the schema:
   ```bash
   psql -d task_manager -f database/schema.sql
   ```
3. Seed the required admin user (done via the backend, see below — it hashes the
   password properly rather than storing it in plain SQL):
   ```bash
   cd backend
   npm run seed
   ```
4. *(Optional)* Add a few sample tasks:
   ```bash
   psql -d task_manager -f ../database/seed.sql
   ```

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your values:

| Variable        | Description                                  | Example                  |
|-----------------|-----------------------------------------------|---------------------------|
| `PORT`          | Port the API listens on                      | `5000`                    |
| `NODE_ENV`      | Environment                                   | `development`             |
| `DB_HOST`       | PostgreSQL host                              | `localhost`                |
| `DB_PORT`       | PostgreSQL port                              | `5432`                     |
| `DB_NAME`       | Database name                                | `task_manager`             |
| `DB_USER`       | Database user                                | `postgres`                 |
| `DB_PASSWORD`   | Database password                            | `postgres`                 |
| `JWT_SECRET`    | Secret used to sign JWTs — change this        | `a_long_random_string`     |
| `JWT_EXPIRES_IN`| Token lifetime                               | `1d`                        |
| `CLIENT_URL`    | Frontend origin, for CORS                    | `http://localhost:5173`    |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

| Variable        | Description                | Example                        |
|-----------------|------------------------------|----------------------------------|
| `VITE_API_URL`  | Base URL of the backend API | `http://localhost:5000/api`    |

## Running the Backend

```bash
cd backend
npm install
cp .env.example .env   # then edit with your DB credentials and a real JWT secret
npm run seed            # creates admin@test.com / 123456
npm run dev              # starts the API on http://localhost:5000
```

Health check: `GET http://localhost:5000/api/health`

## Running the Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev    # starts the app on http://localhost:5173
```

Log in with:
- **Email:** `admin@test.com`
- **Password:** `123456`

## API Documentation

All `/api/tasks/*` routes require an `Authorization: Bearer <token>` header,
obtained from `/api/auth/login`.

### Auth

| Method | Endpoint             | Description                        | Body                          |
|--------|----------------------|-------------------------------------|--------------------------------|
| POST   | `/api/auth/login`    | Log in, returns a JWT + user info  | `{ "email", "password" }`     |
| POST   | `/api/auth/logout`   | Stateless logout (client discards token) | —                        |
| GET    | `/api/auth/me`       | Get the current authenticated user | — (requires auth)             |

### Tasks

| Method | Endpoint                | Description                                              |
|--------|--------------------------|------------------------------------------------------------|
| GET    | `/api/tasks/dashboard`   | Returns `{ total, pending, inProgress, completed, overdue }` |
| GET    | `/api/tasks`             | List tasks. Query params: `search`, `status`, `priority`, `sort` (`newest`\|`oldest`\|`due_date`) |
| GET    | `/api/tasks/:id`         | Get a single task                                          |
| POST   | `/api/tasks`             | Create a task                                               |
| PUT    | `/api/tasks/:id`         | Update a task (partial updates supported)                   |
| DELETE | `/api/tasks/:id`         | Delete a task                                                |

**Task shape:**
```json
{
  "id": 1,
  "user_id": 1,
  "title": "Write README",
  "description": "Cover setup, env vars, API docs",
  "priority": "Low",
  "status": "Pending",
  "due_date": "2026-07-30",
  "created_at": "2026-07-24T10:00:00.000Z",
  "updated_at": "2026-07-24T10:00:00.000Z"
}
```

**Validation rules** (enforced on both frontend and backend):
- `title` is required, max 200 characters
- `priority` is required: `Low` | `Medium` | `High`
- `status` is required: `Pending` | `In Progress` | `Completed`
- `due_date` is required and cannot be earlier than today

## Assumptions Made

- No registration flow — a single seeded admin account is the only user, per the
  brief. The `users` table and password hashing are still fully implemented so
  the app *could* support registration with minimal changes.
- "Overdue" is defined as: status is not `Completed` **and** the due date is
  before today (server's current date), calculated live rather than stored.
- Logout is handled client-side (discarding the JWT) since JWTs are stateless;
  the `/api/auth/logout` endpoint exists mainly for API symmetry and to leave a
  clear extension point for token blacklisting/refresh-token revocation later.
- Search matches task title only (case-insensitive, partial match), per the
  spec. Filters (status, priority) can be combined with search and with each
  other.
- Dates are stored and compared as `DATE` (no time component) to keep "due
  today" and "overdue" checks simple and timezone-predictable.

## Known Limitations

- No pagination — task lists are fetched in full. Fine for demo-scale data, but
  would need a `LIMIT`/`OFFSET` or cursor approach at real scale.
- No refresh-token rotation — JWTs simply expire after `JWT_EXPIRES_IN` and the
  user is redirected to log in again.
- No automated test suite included (noted as a bonus item in the brief).
- No Docker setup included; the app expects a locally reachable PostgreSQL
  instance and two Node processes run directly via `npm run dev`.
"# task-management-system" 
