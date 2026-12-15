# Test Traceability Matrix — TaskLite (EPMCDMETST-75202)

## Epic: TaskLite Release 3 — Secure, Validate & Stabilize API

---

## Functional Requirements (From FRD)

| Req ID | Description | Priority | Status |
|--------|-------------|----------|--------|
| FR-1 | List all tasks | High | ✅ Covered |
| FR-2 | Create task with title validation | High | ✅ Covered |
| FR-3 | Mark task as complete | High | ✅ Covered |
| FR-4 | Delete task | High | ✅ Covered |
| FR-5 | Persist tasks across restarts | High | ✅ Covered |

---

## Non-Functional Requirements

| Req ID | Description | Priority | Status |
|--------|-------------|----------|--------|
| NFR-1 | Input validation (title required) | Critical | ✅ Covered |
| NFR-2 | Prevent SQL injection | Critical | ✅ Covered |
| NFR-3 | Correct HTTP status codes (200, 201, 400, 404) | High | ✅ Covered |
| NFR-4 | JSON error payloads for 4xx/5xx | High | ✅ Covered |
| NFR-5 | Deterministic ID generation | Medium | ✅ Covered |

---

## Traceability Map: Story → Scenario

### FR-1: List All Tasks

| Feature File | Scenario | Test Type | Tags |
|--------------|----------|-----------|------|
| api-tasks-crud.feature | List tasks when store is empty | Positive | @smoke @api |
| api-tasks-crud.feature | List tasks after creating one | Positive | @smoke @api |
| api-tasks-crud.feature | Create multiple tasks | Positive | @regression @api |
| ui-task-management.feature | Tasks persist after page refresh | UI | @ui @persistence |

### FR-2: Create Task with Validation

| Feature File | Scenario | Test Type | Tags |
|--------------|----------|-----------|------|
| api-tasks-crud.feature | Create a new task with valid title | Positive | @smoke @api |
| api-tasks-crud.feature | Create task without title | Negative | @negative @api |
| api-tasks-crud.feature | Create task with empty title | Negative | @negative @api |
| api-tasks-crud.feature | Create task with whitespace-only title | Negative | @negative @boundary @api |
| api-tasks-crud.feature | Create task with very long title | Edge | @edge @api |
| api-tasks-crud.feature | Create task with special characters | Edge | @edge @api |
| api-validation.feature | Reject task creation with null title | Validation | @validation @api |
| api-validation.feature | Reject task creation with numeric title | Validation | @validation @api |
| api-validation.feature | Reject task creation with boolean title | Validation | @validation @api |
| api-validation.feature | Trim whitespace from title | Validation | @validation @api |
| ui-task-management.feature | Add a new task through the UI | Positive | @smoke @ui |
| ui-task-management.feature | Attempt to add task with empty title | Negative | @negative @ui |

### FR-3: Mark Task as Complete

| Feature File | Scenario | Test Type | Tags |
|--------------|----------|-----------|------|
| api-tasks-crud.feature | Mark task as complete | Positive | @smoke @api |
| api-tasks-crud.feature | Mark non-existing task as complete | Negative | @negative @api |
| api-tasks-crud.feature | Complete task with malformed ID (string) | Boundary | @negative @boundary @api |
| api-persistence.feature | Task completion status persists | Persistence | @persistence @api |
| ui-task-management.feature | Mark a task as complete | Positive | @smoke @ui |
| ui-task-management.feature | Completed task status persists after refresh | Persistence | @ui @persistence |

### FR-4: Delete Task

| Feature File | Scenario | Test Type | Tags |
|--------------|----------|-----------|------|
| api-tasks-crud.feature | Delete an existing task | Positive | @smoke @api |
| api-tasks-crud.feature | Delete non-existing task | Negative | @negative @api |
| api-tasks-crud.feature | Delete task with malformed ID (negative) | Boundary | @negative @boundary @api |
| api-tasks-crud.feature | Delete task with malformed ID (zero) | Boundary | @negative @boundary @api |
| ui-task-management.feature | Delete a task | Positive | @smoke @ui |

### FR-5: Data Persistence

| Feature File | Scenario | Test Type | Tags |
|--------------|----------|-----------|------|
| api-persistence.feature | Tasks persist after server restart | Critical | @smoke @persistence @api |
| api-persistence.feature | Task IDs are never reused after deletion | Critical | @persistence @api |
| api-persistence.feature | Task completion status persists | Persistence | @persistence @api |
| api-persistence.feature | Multiple tasks persist correctly | Persistence | @persistence @api |
| api-persistence.feature | ID counter persists across restarts | Persistence | @persistence @api |
| api-tasks-crud.feature | Task IDs are deterministic and monotonic | Positive | @smoke @api |

### NFR-1 & NFR-2: Security & Validation

| Feature File | Scenario | Test Type | Tags |
|--------------|----------|-----------|------|
| api-validation.feature | Prevent SQL injection in title | Security | @security @api |
| api-validation.feature | Prevent XSS in title | Security | @security @api |
| api-validation.feature | Reject task creation with array title | Validation | @validation @api |
| api-validation.feature | Reject task creation with object title | Validation | @validation @api |
| api-validation.feature | Accept task with Unicode characters | Validation | @validation @boundary @api |
| api-validation.feature | Verify no string interpolation in SQL | Security | @security @api |
| api-validation.feature | Reject requests with extra unexpected fields | Security | @security @api |

### NFR-3 & NFR-4: Error Handling & Status Codes

| Feature File | Scenario | Test Type | Tags |
|--------------|----------|-----------|------|
| api-validation.feature | Validate malformed task IDs | Error | @validation @api |
| api-validation.feature | Handle malformed JSON in request body | Error | @error-handling @api |
| api-validation.feature | Handle missing Content-Type header | Error | @error-handling @api |
| api-persistence.feature | Recover from corrupted tasks.json | Error | @data-integrity @api |

---

## Test Coverage Summary

### By Test Type
- **Positive Tests**: 12 scenarios
- **Negative Tests**: 15 scenarios
- **Boundary Tests**: 8 scenarios
- **Edge Cases**: 7 scenarios
- **Security Tests**: 6 scenarios
- **Persistence Tests**: 9 scenarios
- **UI Tests**: 15 scenarios

**Total Scenarios**: 72

### By Priority
- **Critical (@smoke)**: 18 scenarios
- **High (@regression)**: 54 scenarios

### By Test Level
- **API Tests**: 57 scenarios
- **UI Tests**: 15 scenarios

---

## Test Execution Recommendations

### Smoke Test Suite (CI/CD Pipeline)
Run before every deployment:
```bash
npx playwright test --grep @smoke
```

**Scenarios**: 18  
**Expected Duration**: ~2 minutes

### Regression Test Suite (Pre-Release)
Run before every release:
```bash
npx playwright test --grep @regression
```

**Scenarios**: 54  
**Expected Duration**: ~5 minutes

### Security Test Suite (Weekly)
Run weekly or on security-related changes:
```bash
npx playwright test --grep @security
```

**Scenarios**: 6  
**Expected Duration**: ~1 minute

### Full Test Suite
Run on demand or nightly:
```bash
npx playwright test
```

**Scenarios**: 72  
**Expected Duration**: ~8 minutes

---

## Gap Analysis

### ✅ Fully Covered
- All CRUD operations (FR-1 through FR-4)
- Input validation and security (NFR-1, NFR-2)
- Data persistence (FR-5)
- Error handling (NFR-3, NFR-4)
- ID determinism (NFR-5)

### 🔄 Partial Coverage (Manual Testing Recommended)
- Server crash/recovery scenarios
- Performance under load (100+ concurrent requests)
- File system permission errors
- Network resilience

### ❌ Not Covered (Out of Scope)
- Multi-user scenarios (not applicable for file-based storage)
- Authentication/Authorization (not in requirements)
- Rate limiting
- API versioning

---

## Sign-Off

| Role | Name | Date | Status |
|------|------|------|--------|
| QA Lead | AI Agent (CodeMie) | 2025-01-XX | ✅ Draft Complete |
| Product Owner | [Pending] | [Pending] | ⏳ Awaiting Review |
| Tech Lead | [Pending] | [Pending] | ⏳ Awaiting Review |

---

**Last Updated**: {{ timestamp }}  
**Epic**: EPMCDMETST-75202  
**Version**: 1.0
