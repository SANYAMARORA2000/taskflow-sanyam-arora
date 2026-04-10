# TaskFlow

A task management web app built as a frontend-only assignment. Manages projects and tasks with full CRUD, JWT-based auth flow, and a mock API via MSW (Mock Service Worker).

---

## Screenshots

### Login
![Login page](screenshots/login.png)

### Register
![Register page](screenshots/register.png)

### Projects — Dark Mode
![Projects list dark mode](screenshots/projects.png)

### Projects — Light Mode
![Projects list light mode](screenshots/light mode.png)

### Project Detail — Kanban Board
![Project detail with kanban columns](screenshots/project-detail.png)

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + TypeScript |
| Routing | React Router v6 |
| HTTP | Axios |
| API Mocking | MSW v2 (Mock Service Worker) |
| Build | Vite |
| Serve (prod) | nginx (multi-stage Docker) |

---

## Architecture Decisions & Tradeoffs

- **MSW for mocking**: Intercepts real network requests at the service worker level, making the API layer identical to a real backend integration. Swap `src/api/client.ts` base URL to point at a real API with zero other changes.
- **Auth context + localStorage**: Simple and sufficient for a frontend-only app. A real app would use httpOnly cookies to prevent XSS token theft.
- **Plain CSS with variables**: Keeps the bundle small and avoids framework lock-in. Tradeoff: more verbose than Tailwind for one-off styles.
- **In-memory mock data**: Data resets on page refresh. A real backend with PostgreSQL would persist state.
- **No global state library**: React Context is sufficient here. Would add Zustand or React Query for a real app with caching needs.

---

## Setup & Running

### Option 1 — Docker (recommended)

```bash
git clone https://github.com/SANYAMARORA2000/taskflow-sanyam-arora.git
cd taskflow-sanyam-arora
docker compose up
```

Open http://localhost:3000

### Option 2 — Local dev

```bash
npm install
npm run dev
```

Open http://localhost:5173

---

## Test Credentials

| Field | Value |
|---|---|
| Email | demo@taskflow.com |
| Password | password123 |

The seed data includes 2 projects with 7 tasks across different statuses and priorities.

---

## API Reference (Mock endpoints via MSW)

| Method | Path | Description |
|---|---|---|
| POST | /api/auth/login | Login, returns JWT + user |
| POST | /api/auth/register | Register new user |
| GET | /api/projects | List user's projects |
| POST | /api/projects | Create project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| GET | /api/projects/:id/tasks | List tasks for project |
| POST | /api/projects/:id/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

All authenticated endpoints require `Authorization: Bearer <token>` header.

---

## Shortcuts & Future Improvements

**Shortcuts taken:**
- Mock data resets on refresh (no IndexedDB/localStorage persistence)
- Token validation is simplified (base64 of user ID, not real JWT with signature)
- MSW runs in production build intentionally — this is a frontend-only app with no real backend, so the service worker mock is the permanent API layer
- No unit or integration tests

**Implemented bonus features:**
- Drag-and-drop between task columns with optimistic updates and revert on failure
- Dark mode toggle that persists across sessions via localStorage
- Status filter on project detail page

**With more time:**
- Add React Query for data fetching, caching, and background refetching
- Add due dates and task assignment to other users
- Write component tests with Vitest + Testing Library
- Add proper JWT signing even in the mock layer
