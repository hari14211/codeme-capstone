# EPMCDMETST-75202 — Implementation Plan
## TaskLite Release 3: Secure, Validate & Stabilize API

> **Version:** v1 — Approved  
> **Epic:** [EPMCDMETST-75202](https://jiraeu.epam.com/browse/EPMCDMETST-75202)  
> **Repository:** [hari14211/codeme-capstone](https://github.com/hari14211/codeme-capstone)  
> **Plan Branch:** `plan/EPMCDMETST-75202`

---

## 1. Objective & Scope

### Objective
Harden the TaskLite API and UI against SQL injection, enforce server-side input validation with correct HTTP status codes, improve UI error feedback, add runtime configurability, and establish baseline automated tests.

### In Scope
- Parameterized SQL for all task write routes (INSERT, UPDATE, DELETE)
- Server-side validation for `title` and `id` fields
- Standardized HTTP status codes (200/201/400/404/500) with JSON error payloads
- UI enhancements: hide/disable "Done" for completed tasks; display error messages on failure
- Configurable `PORT` via environment variable
- Baseline automated tests for core flows (list, add, complete, delete)

### Out of Scope
- Authentication / authorization
- Frontend framework migration
- Database schema migrations

### Success Metrics
- 0 string-interpolated SQL statements in task write routes
- Invalid inputs return 4xx with JSON error payload
- DB/runtime errors return 5xx with JSON error payload
- Automated tests cover list/add/complete/delete and pass reliably

---

## 2. Child Stories

| # | Jira Key | Summary | Status |
|---|----------|---------|--------|
| 1 | [EPMCDMETST-75203](https://jiraeu.epam.com/browse/EPMCDMETST-75203) | Secure DB access — parameterized SQL | Open |
| 2 | [EPMCDMETST-76691](https://jiraeu.epam.com/browse/EPMCDMETST-76691) | Parameterize SQL for task mutations | Open |
| 3 | [EPMCDMETST-75204](https://jiraeu.epam.com/browse/EPMCDMETST-75204) | Server-side validation & correct HTTP status codes | Open |
| 4 | [EPMCDMETST-76692](https://jiraeu.epam.com/browse/EPMCDMETST-76692) | Server-side validation & correct HTTP responses | Open |
| 5 | [EPMCDMETST-75205](https://jiraeu.epam.com/browse/EPMCDMETST-75205) | Improve reliability: error handling + configurable port; UI shows errors | Open |
| 6 | [EPMCDMETST-76693](https://jiraeu.epam.com/browse/EPMCDMETST-76693) | UI feedback + runtime configurability | Open |

> **Note:** Stories 75203 & 76691 cover the same theme (SQL parameterization); 75204 & 76692 cover the same theme (validation); 75205 & 76693 overlap on UI/configurability. Grouped into 3 logical tracks below.

---

## 3. Work Breakdown Structure

### Track A — SQL Security (Stories: EPMCDMETST-75203, EPMCDMETST-76691)

| Task ID | Task | Depends On | Estimate |
|---------|------|-----------|----------|
| A1 | Audit all task write routes for string-interpolated SQL | — | 2h |
| A2 | Refactor `POST /api/tasks` to use parameterized query | A1 | 2h |
| A3 | Refactor `PUT /api/tasks/:id/complete` to use parameterized query | A1 | 1h |
| A4 | Refactor `DELETE /api/tasks/:id` to use parameterized query | A1 | 1h |
| A5 | Write automated tests: SQL injection attempt returns safe response | A2–A4 | 3h |
| A6 | Code review & merge | A5 | 1h |

### Track B — Validation & HTTP Status Codes (Stories: EPMCDMETST-75204, EPMCDMETST-76692)

| Task ID | Task | Depends On | Estimate |
|---------|------|-----------|----------|
| B1 | Add middleware/helper for `title` validation (empty/whitespace → 400) | — | 2h |
| B2 | Add `id` validation middleware (non-positive-integer → 400) | — | 1h |
| B3 | Return `201` on successful task creation with created resource/id | B1 | 1h |
| B4 | Return `404` when `PUT` or `DELETE` targets non-existent id | B2 | 2h |
| B5 | Ensure all DB/runtime errors return `5xx` with JSON payload | — | 2h |
| B6 | Write automated tests for all validation paths | B1–B5 | 3h |
| B7 | Code review & merge | B6 | 1h |

### Track C — UI Feedback & Configurability (Stories: EPMCDMETST-75205, EPMCDMETST-76693)

| Task ID | Task | Depends On | Estimate |
|---------|------|-----------|----------|
| C1 | Read `PORT` env var in server startup; default to 3000 | — | 1h |
| C2 | UI: hide/disable "Done" button for completed tasks | — | 2h |
| C3 | UI: display readable error message on Add/Complete/Delete failure (non-2xx) | — | 3h |
| C4 | Write automated tests: error message rendered on API failure | C3 | 2h |
| C5 | Code review & merge | C1–C4 | 1h |

---

## 4. Sprint Allocation (2-week sprints)

| Sprint | Tracks | Stories Covered | Goal |
|--------|--------|-----------------|------|
| Sprint 1 | Track A (A1–A6) | EPMCDMETST-75203, EPMCDMETST-76691 | Eliminate SQL injection vulnerabilities |
| Sprint 2 | Track B (B1–B7) | EPMCDMETST-75204, EPMCDMETST-76692 | Full validation & correct HTTP codes |
| Sprint 3 | Track C (C1–C5) | EPMCDMETST-75205, EPMCDMETST-76693 | UI feedback + configurability |

> Tracks B and C have no hard dependency on Track A, but Track A should be completed first for a stable baseline. B and C can run in parallel if two developers are available.

---

## 5. Effort Estimates

| Track | Story Points | Hours |
|-------|------------:|------:|
| Track A — SQL Security | 5 SP | ~10h |
| Track B — Validation & HTTP Codes | 8 SP | ~12h |
| Track C — UI Feedback & Config | 5 SP | ~9h |
| **Total** | **18 SP** | **~31h** |

---

## 6. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Duplicate stories (75203/76691, 75204/76692) may cause merge conflicts | Medium | High | Assign one developer per track; close duplicate after implementation |
| DB library may not support parameterized queries natively | Low | High | Confirm DB driver support (e.g., `pg`, `better-sqlite3`) in Sprint 1 spike |
| UI changes break existing happy-path tests | Medium | Medium | Run regression suite after each PR merge |
| `PORT` env-var change breaks CI/CD pipeline configs | Low | Medium | Update CI config alongside C1 task |

---

## 7. Definition of Done (per Phase)

| Phase | Definition of Done |
|-------|--------------------|
| **Design** | All tasks documented; duplicates resolved; architecture decisions logged |
| **Dev** | Code passes lint, all new paths covered by tests, no string-interpolated SQL remains |
| **Review** | PR approved by ≥1 reviewer; no open blocking comments |
| **Test** | All automated tests pass; injection attempts return safe responses; 4xx/5xx verified |
| **Deploy** | App starts with `PORT` env var; smoke test against staging passes |
| **Docs** | README updated with env vars; API error contract documented |

---

## 8. Branching Strategy & Commit Convention

### Branch Naming
```
feature/EPMCDMETST-75203-parameterized-sql
feature/EPMCDMETST-76691-parameterized-sql-mutations
feature/EPMCDMETST-75204-validation-http-codes
feature/EPMCDMETST-76692-validation-http-responses
feature/EPMCDMETST-75205-error-handling-port-config
feature/EPMCDMETST-76693-ui-feedback-configurability
```

### Commit Message Convention
```
EPMCDMETST-<KEY>: <imperative short description>

Examples:
EPMCDMETST-75203: refactor POST /api/tasks to use parameterized SQL
EPMCDMETST-75204: add title validation middleware returning 400
EPMCDMETST-75205: read PORT from env var, default to 3000
```

### Rules
- Never push directly to `main` / `master` / `codemie`
- All work via PRs with at least 1 reviewer approval
- Plan branch: `plan/EPMCDMETST-75202`
- Squash merge preferred to keep history clean

---

## 9. Traceability Matrix

| Story | Design Task | Code Task(s) | Test Task(s) |
|-------|------------|--------------|--------------|
| EPMCDMETST-75203 | A1 | A2, A3, A4 | A5 |
| EPMCDMETST-76691 | A1 | A2, A3, A4 | A5 |
| EPMCDMETST-75204 | B1, B2 | B3, B4, B5 | B6 |
| EPMCDMETST-76692 | B1, B2 | B3, B4, B5 | B6 |
| EPMCDMETST-75205 | C1, C2 | C1, C2, C3 | C4 |
| EPMCDMETST-76693 | C1, C2 | C1, C2, C3 | C4 |

---

## 10. Assumptions

1. Repository is `hari14211/codeme-capstone` on GitHub (default branch: `codemie`).
2. DB driver supports parameterized queries (e.g., `better-sqlite3` or `pg`).
3. Frontend is plain HTML/JS — no framework migration needed.
4. Stories 75203/76691 and 75204/76692 are intentional duplicates — to be confirmed with the team.
5. CI pipeline exists (`.github/workflows/ci.yml`) and can be updated for new env vars.
6. 2-week sprint cadence is in use.

---

*Plan generated by CodeMie Technical Project Planner — EPMCDMETST-75202*
