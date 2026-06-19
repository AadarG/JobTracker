# JobTrack — Job Application Tracker

A full-stack web app to track job applications through every stage of the hiring process.

![JobTrack Screenshot](./screenshot.png)

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| Backend | Node.js, Express 4, TypeScript |
| Database | PostgreSQL 16 |
| API Style | REST |
| Containerization | Docker + docker-compose |

## Features

- ✅ Full CRUD for job applications
- ✅ Filter by status (Applied / Interviewing / Offer / Rejected)
- ✅ Search by company name or job title (debounced)
- ✅ Pagination (10 per page)
- ✅ Status summary cards with click-to-filter
- ✅ Confirmation dialog for deletions
- ✅ Loading states and toast notifications
- ✅ TypeScript strict mode (both frontend & backend)
- ✅ DB migrations with trigger for `updated_at`
- ✅ Unit tests
- ✅ Docker + docker-compose

## Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or Docker)
- npm

## Environment Variables

### Backend (`backend/.env`)
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/job_tracker
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

See `.env.example` files in each directory.

## Installation (Local Dev)

### 1. Clone and install

```bash
git clone <repo-url>
cd job-tracker

# Install backend deps
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 2. Start PostgreSQL

```bash
# Option A: Docker (easiest)
docker run -d \
  --name job_tracker_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=job_tracker \
  -p 5432:5432 \
  postgres:16-alpine

# Option B: Use your local Postgres instance
# Create a database: createdb job_tracker
```

### 3. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
# Edit backend/.env with your DATABASE_URL
```

### 4. Run migrations

```bash
cd backend
npm run migrate
```

### 5. Run in development

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Docker (Full Stack)

```bash
docker-compose up --build
```

This starts PostgreSQL, runs migrations, starts the backend on `:4000`, and the frontend on `:3000`.

## Running Tests

```bash
cd backend
npm test
```

## API Documentation

Base URL: `http://localhost:4000`

### Endpoints

#### `GET /applications`
List all applications with optional filters.

Query params:
- `status` — `Applied | Interviewing | Offer | Rejected`
- `search` — search by company name or job title
- `page` — page number (default: 1)
- `limit` — per page (default: 10)

**Response:**
```json
{
  "data": [...],
  "total": 42,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
```

#### `GET /applications/:id`
Get a single application.

#### `POST /applications`
Create a new application.

**Body:**
```json
{
  "company_name": "Anthropic",
  "job_title": "Software Engineer",
  "job_type": "Full-time",
  "status": "Applied",
  "applied_date": "2024-06-19",
  "notes": "Referral from Jane"
}
```

#### `PATCH /applications/:id`
Partially update an application (any subset of fields).

#### `DELETE /applications/:id`
Delete an application. Returns `204 No Content`.

#### `GET /health`
Health check. Returns `{ "status": "ok", "timestamp": "..." }`.

## Database Schema

```sql
CREATE TABLE applications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(255) NOT NULL,
  job_title    VARCHAR(255) NOT NULL,
  job_type     ENUM('Internship','Full-time','Part-time') NOT NULL,
  status       ENUM('Applied','Interviewing','Offer','Rejected') NOT NULL DEFAULT 'Applied',
  applied_date DATE NOT NULL,
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()  -- auto-updated via trigger
);
```

## Project Structure

```
job-tracker/
├── backend/
│   ├── src/
│   │   ├── __tests__/      # Unit tests
│   │   ├── controllers/    # Route handlers
│   │   ├── db/             # Pool, migrations
│   │   ├── middleware/      # Validation
│   │   ├── routes/         # Express routers
│   │   ├── types/          # TypeScript types
│   │   └── index.ts        # Entry point
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js app router
│   │   ├── components/     # React components
│   │   ├── lib/            # API client
│   │   └── types/          # Shared types
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```
