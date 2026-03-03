# Full-Stack Assignment

Python FastAPI Backend + Next.js Frontend + PostgreSQL

## Timeline

**Duration:** 24 hours

## Objective

Build a small task management system consisting of a Python FastAPI backend, a Next.js frontend, and a PostgreSQL database.

The application should allow users to create and manage tasks, assign tasks to users, update task status, and retrieve tasks with filtering.

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Backend API | Python FastAPI |
| Frontend | Next.js |
| Database | PostgreSQL |
| Database Driver | psycopg2 or asyncpg |
| API Communication | REST APIs using fetch() |
| E2E Testing | Playwright |

## Project Overview

Develop a Task Management Dashboard with the following capabilities:

- Create users
- Create tasks
- Assign tasks to users
- Update task status
- Retrieve tasks
- Filter tasks using query parameters

The Next.js frontend should communicate with the FastAPI backend via REST APIs.

## Backend API Requirements

### User APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/users | Create a new user |
| GET | /api/users | Retrieve all users |
| GET | /api/users/{id} | Retrieve a user by ID |

### Task APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tasks | Create a new task |
| GET | /api/tasks | Retrieve all tasks |
| GET | /api/tasks/{id} | Retrieve a specific task |
| PUT | /api/tasks/{id} | Update a task |
| DELETE | /api/tasks/{id} | Delete a task |

### Task Filtering

The `/api/tasks` endpoint should support filtering using query parameters.

| Filter | Example |
|--------|---------|
| Status | /api/tasks?status=pending |
| User | /api/tasks?user_id=2 |
| Combined filters | /api/tasks?status=completed&user_id=1 |

## Deliverables

| Item | Description |
|------|-------------|
| Source Code | GitHub repository containing backend and frontend |
| README | Setup instructions to run the project |
| E2E Tests | Playwright test suite covering user workflows |
| Screenshots | Screenshots demonstrating the application functionality |

## Submission Guidelines

- The solution should be implemented from scratch.
- You are free to use coding assistants or AI coding agents while developing the solution.
- However, do not use an existing GitHub project or template as the base implementation.
- Running e2e playwright suite