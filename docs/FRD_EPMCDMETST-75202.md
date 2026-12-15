# FRD — TaskLite Release 3 (EPMCDMETST-75202)

## Purpose
Harden and stabilize the TaskLite API by enforcing validation, standardizing error handling/status codes, improving resiliency, and adding baseline automated tests.

## Scope
### In scope (as implemented)
- API endpoints for tasks:
  - list
  - create with validation
  - complete by ID
  - delete by ID
- Consistent JSON error payloads for validation/unknown IDs
- File-based persistence (`tasks.json`) with safe write behavior
- Automated tests covering core flows

### Out of scope (not implemented in current codebase)
- SQL database storage (the implementation uses file-backed JSON store)
- Authentication/authorization
- Advanced UI feedback behavior beyond serving static files

## Personas
- End user: wants to manage tasks (create/complete/delete)
- Developer/maintainer: wants predictable API contracts, tests, and safe persistence

## Functional Requirements (mapped to Epic goals)

### FR-1: List tasks
- **Endpoint:** `GET /api/tasks`
- **Behavior:** returns all tasks as JSON array
- **Acceptance criteria:**
  - returns `200` with JSON array
  - empty system returns `[]`

### FR-2: Create task with validation
- **Endpoint:** `POST /api/tasks`
- **Input:** `{ "title": "..." }`
- **Behavior:** trims `title` and requires non-empty value
- **Acceptance criteria:**
  - valid title returns `201` with created task `{ id, title, completed }`
  - missing/blank/non-string title returns `400` with `{ "error": "title is required" }`

### FR-3: Complete task by ID
- **Endpoint:** `PUT /api/tasks/:id/complete`
- **Behavior:** marks task complete
- **Acceptance criteria:**
  - valid existing ID returns `200` with updated task
  - malformed or unknown ID returns `404` with `{ "error": "task not found" }`

### FR-4: Delete task by ID
- **Endpoint:** `DELETE /api/tasks/:id`
- **Behavior:** deletes task if it exists
- **Acceptance criteria:**
  - existing ID returns `200` with `{ "message": "ok" }`
  - malformed or unknown ID returns `404` with `{ "error": "task not found" }`

### FR-5: Persistence and ID behavior
- **Behavior:** tasks persist to disk and IDs are monotonic (not reused)
- **Acceptance criteria:**
  - tasks exist after restarting the store (same `tasks.json`)
  - after deletion, newly created task has a new ID (greater than previous)

## Non-Functional Requirements (NFRs)

- **NFR-1 (Stability):** writes should avoid partial/half-written state on crash (temp write + rename).
- **NFR-2 (API correctness):** standard HTTP codes for common failure modes:
  - validation -> 400
  - unknown resource -> 404
- **NFR-3 (Testability):** automated tests cover list/add/complete/delete and run in CI.

## Assumptions
- Single-process access to `tasks.json` (no explicit file locking for concurrent writers).
- UI is served as static assets by Express; UI behavior changes are not specified/validated here.

## Traceability to tests
- Core lifecycle (create/complete/delete): `.codemie/tasklite1/test/api.test.js`
- Validation failures: `rejects missing or blank titles`
- Malformed/unknown IDs: `unknown or malformed ids return 404`
- Persistence: `data persists across store instances`
- ID monotonicity: `ids are never reused after a delete`
