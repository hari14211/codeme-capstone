# TaskLite (Capstone)

TaskLite is a small task manager consisting of:
- an Express-based JSON API
- a static HTML/JS client served by the same server
- a file-backed JSON store (`tasks.json`) for persistence

> Jira Epic: EPMCDMETST-75202 — TaskLite Release 3 — Secure, Validate & Stabilize API

## Features
- List tasks
- Create tasks with server-side validation (`title` is required)
- Mark tasks complete
- Delete tasks
- Deterministic IDs (never reused after delete)
- Baseline API tests for core flows

## Tech stack
- Node.js 20+
- Express 4.x
- Built-in Node test runner (`node:test`)

## Repo layout
- `.codemie/tasklite1/server.js` — Express app + API routes + static serving
- `.codemie/tasklite1/store.js` — file-backed store implementation
- `.codemie/tasklite1/public/` — UI assets (`index.html`, `app.js`)
- `.codemie/tasklite1/test/` — API tests
- `.github/workflows/ci.yml` — CI running tests on PRs

## Prerequisites
- Node.js 20+ recommended (matches CI)

## Setup

```bash
cd .codemie/tasklite1
npm install
```

## Run locally

```bash
cd .codemie/tasklite1
npm start
```

Open: http://localhost:3001  
To change port: set `PORT`.

## Test

```bash
cd .codemie/tasklite1
npm test
```

Playwright E2E/API tests live in `.codemie/tasklite1/tests/` — see [.codemie/tasklite1/tests/TESTING.md](.codemie/tasklite1/tests/TESTING.md) for setup, commands and troubleshooting.

## API Summary

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/api/tasks` | List all tasks | 200 + `[]` | — |
| POST | `/api/tasks` | Create task from `{ "title": "..." }` | 201 + task | 400 `{ "error": "title is required" }` |
| PUT | `/api/tasks/:id/complete` | Mark complete | 200 + task | 404 `{ "error": "task not found" }` |
| DELETE | `/api/tasks/:id` | Delete task | 200 `{ "message": "ok" }` | 404 `{ "error": "task not found" }` |

### Notes on input validation
- `title` is trimmed and must be a non-empty string
- `id` must be a positive integer; malformed IDs return 404

## Storage
Tasks are stored in `.codemie/tasklite1/tasks.json`. The JSON file replaces `better-sqlite3`, whose native build fails on some Windows setups.

Writes are performed by writing a temp file and renaming it into place to reduce the chance of partial writes after crashes.

## Troubleshooting
- If `npm test` fails due to port conflicts: tests bind to an ephemeral port (`listen(0)`), so conflicts are unlikely—check for environment/network restrictions.
- If you changed Node versions: align with Node 20 (CI).

## Contributing
- Create a feature branch (e.g., `feature/EPMCDMETST-75202-docs`)
- Open a PR against the default branch
