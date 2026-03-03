# Task Dashboard (FastAPI + Next.js + PostgreSQL + Playwright)

This project implements the assignment in `E2E_Assignment.md`:
- Create users
- Create tasks
- Assign tasks to users
- Update task status
- Retrieve tasks
- Filter tasks by `status` and `user_id`
- E2E test coverage with Playwright

## Project Structure

- `backend/app/main.py` FastAPI routes for users and tasks
- `backend/app/database.py` PostgreSQL connection and schema initialization
- `pages/index.tsx` Next.js dashboard UI
- `lib/api.ts` Frontend REST client helpers
- `tests/task-dashboard.spec.ts` Playwright E2E workflow test

## Prerequisites

- Node.js 20+
- Python 3.10+
- PostgreSQL 14+ (or Docker)

## Setup

1. Start PostgreSQL (Docker option):
```bash
docker compose up -d
```

2. Install backend dependencies:
```bash
python -m pip install -r backend/requirements.txt
```

3. Install frontend and Playwright dependencies:
```bash
npm install
npx playwright install
```

4. Set environment variables (PowerShell example):
```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5532/task_dashboard"
$env:NEXT_PUBLIC_API_BASE_URL="http://127.0.0.1:8000"
```

## Run the Application

Run backend and frontend together:
```bash
npm run dev:all
```

Frontend: `http://127.0.0.1:3000`  
Backend docs: `http://127.0.0.1:8000/docs`

## Run E2E Tests

Make sure frontend and backend are running, then run:
```bash
npm run test:e2e
```

## API Endpoints

### Users
- `POST /api/users`
- `GET /api/users`
- `GET /api/users/{id}`

### Tasks
- `POST /api/tasks`
- `GET /api/tasks`
- `GET /api/tasks/{id}`
- `PUT /api/tasks/{id}`
- `DELETE /api/tasks/{id}`

### Filtering
- `GET /api/tasks?status=pending`
- `GET /api/tasks?user_id=2`
- `GET /api/tasks?status=completed&user_id=1`
