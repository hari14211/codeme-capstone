# 🧪 TaskLite Test Suite

## Epic: EPMCDMETST-75202 — Secure, Validate & Stabilize API

Comprehensive automated test suite for TaskLite using Playwright (TypeScript) and Gherkin BDD scenarios.

---

## 📂 Project Structure

```
.codemie/tasklite1/
├── tests/
│   ├── features/                           # 📋 Gherkin BDD Feature Files
│   │   ├── api-tasks-crud.feature         # CRUD operations (27 scenarios)
│   │   ├── api-validation.feature         # Validation & security (18 scenarios)
│   │   ├── api-persistence.feature        # Data persistence (9 scenarios)
│   │   └── ui-task-management.feature     # UI workflows (18 scenarios)
│   │
│   ├── e2e/                               # 🤖 Playwright Test Scripts
│   │   ├── api/
│   │   │   ├── tasks.api.spec.ts         # API CRUD tests
│   │   │   └── validation.api.spec.ts    # Validation & security tests
│   │   ├── ui/
│   │   │   └── tasks.ui.spec.ts          # UI E2E tests
│   │   ├── fixtures/
│   │   │   └── test-fixtures.ts          # Reusable test helpers
│   │   └── pages/
│   │       └── TaskPage.ts               # Page Object Model
│   │
│   ├── reports/                           # 📊 Generated Reports (auto)
│   │   ├── html/                          # HTML test report
│   │   ├── json/                          # JSON results
│   │   └── junit/                         # JUnit XML
│   │
│   └── TRACEABILITY_MATRIX.md            # 📋 Requirements mapping
│
├── playwright.config.ts                   # ⚙️ Playwright configuration
├── tsconfig.json                          # 🔧 TypeScript configuration
└── package.json                           # 📦 Dependencies & scripts
```

---

## 🎯 Test Coverage

### **Total: 72 Test Scenarios**

#### By Test Level:
- **API Tests**: 57 scenarios
- **UI Tests**: 15 scenarios

#### By Type:
- ✅ **Positive Tests**: 12 scenarios
- ❌ **Negative Tests**: 15 scenarios
- 🔄 **Boundary Tests**: 8 scenarios
- 🌟 **Edge Cases**: 7 scenarios
- 🔒 **Security Tests**: 6 scenarios (SQL injection, XSS)
- 💾 **Persistence Tests**: 9 scenarios
- 🖥️ **UI/Accessibility**: 15 scenarios

#### By Priority:
- 🔥 **Smoke (@smoke)**: 18 scenarios (critical path)
- 🔁 **Regression**: 54 scenarios (full coverage)

---

## 🚀 Quick Start

### 1. Installation

```bash
cd .codemie/tasklite1

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium firefox webkit
```

### 2. Run Tests

```bash
# Run all tests
npm run test:playwright

# Run smoke tests only (fastest)
npm run test:smoke

# Run API tests only
npm run test:api

# Run UI tests only
npm run test:ui

# View test report
npm run test:report
```

---

## 📋 Available NPM Scripts

| Command | Description | Duration |
|---------|-------------|----------|
| `npm run test:playwright` | Run all tests | ~8 min |
| `npm run test:api` | API tests only | ~4 min |
| `npm run test:ui` | UI tests only | ~3 min |
| `npm run test:smoke` | Critical path tests | ~2 min |
| `npm run test:report` | View HTML report | - |

---

## 🎨 Test Features

### ✅ Implemented Best Practices

1. **Page Object Model (POM)**
   - Encapsulated UI interactions
   - Reusable page methods
   - Easy maintenance

2. **Reusable Fixtures**
   - `TaskHelper`: API test utilities
   - `TestDataGenerator`: Test data creation
   - Automatic cleanup (before/after)

3. **No Hard-Coded Waits**
   - Playwright auto-waits for elements
   - Smart network idle detection
   - Configurable timeouts

4. **Configurable Base URL**
   - Environment variable support
   - Easy to test different environments

5. **Comprehensive Reporting**
   - HTML report (visual)
   - JSON report (CI/CD)
   - JUnit XML (integration)
   - Screenshots on failure
   - Video recording on failure
   - Trace files for debugging

6. **Multi-Browser Support**
   - Chromium (Chrome/Edge)
   - Firefox
   - WebKit (Safari)
   - Mobile viewports

---

## 🔍 Test Examples

### API Test Example

```typescript
test('Create a new task with valid title (@positive @smoke)', async ({ taskHelper }) => {
  const task = await taskHelper.createTask('Buy groceries');
  
  expect(task.id).toBeGreaterThan(0);
  expect(task.title).toBe('Buy groceries');
  expect(task.completed).toBe(false);
});
```

### UI Test Example

```typescript
test('Add a new task through the UI (@positive @smoke)', async ({ page }) => {
  const taskPage = new TaskPage(page);
  await taskPage.goto();
  await taskPage.addTask('Buy groceries');
  
  const exists = await taskPage.taskExists('Buy groceries');
  expect(exists).toBe(true);
});
```

---

## 🏷️ Test Tags & Filtering

### Run Tests by Tag

```bash
# Smoke tests (critical path)
npx playwright test --grep @smoke

# Security tests
npx playwright test --grep @security

# Negative tests
npx playwright test --grep @negative

# API tests only
npx playwright test --grep @api

# UI tests only
npx playwright test --grep @ui

# Boundary tests
npx playwright test --grep @boundary

# Edge cases
npx playwright test --grep @edge
```

---

## 📊 Test Reports

### HTML Report (Recommended)

```bash
npm run test:report
```

**Location**: `tests/reports/html/index.html`

Features:
- ✅ Pass/Fail summary
- ⏱️ Execution time per test
- 📸 Screenshots on failure
- 🎥 Video recordings
- 🔍 Detailed logs
- 📈 Trend analysis

### JSON Report (CI/CD)

**Location**: `tests/reports/json/test-results.json`

Use for:
- CI/CD pipelines
- Custom reporting
- Metrics collection

### JUnit XML (Jenkins/CI)

**Location**: `tests/reports/junit/results.xml`

Use for:
- Jenkins integration
- Azure DevOps
- GitLab CI

---

## 🐛 Debugging

### Debug Mode

```bash
# Run tests in debug mode (step through)
npx playwright test --debug

# Debug specific test
npx playwright test tests/e2e/api/tasks.api.spec.ts --debug
```

### Headed Mode (See Browser)

```bash
npx playwright test --headed
```

### View Traces

```bash
npx playwright show-trace tests/reports/traces/<test-name>.zip
```

### Common Issues

**Port already in use** (`EADDRINUSE`) — stop any running TaskLite instance:

```bash
# Windows
taskkill /F /IM node.exe

# Linux/Mac
pkill -f "node server.js"
```

**Playwright not installed** (`browserType.launch: Executable doesn't exist`):

```bash
npx playwright install chromium firefox webkit
```

**Tests failing randomly** — increase the timeout in `playwright.config.ts`, check for hard-coded waits (Playwright should auto-wait), or run with `--retries=2`.

**Tests pass locally but fail in CI** — ensure CI uses the same Node version (20+) and has sufficient resources.

---

## 🔧 Configuration

### Environment Variables

Create `.env` file (optional):

```bash
BASE_URL=http://localhost:3001
PORT=3001
```

### Playwright Config

Edit `playwright.config.ts`:

```typescript
{
  baseURL: process.env.BASE_URL || 'http://localhost:3001',
  timeout: 30000,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined
}
```

---

## 📋 Traceability Matrix

See `tests/TRACEABILITY_MATRIX.md` for complete mapping:

- Epic → Features
- Features → Scenarios
- Scenarios → Test Scripts
- Requirements → Test Coverage

---

## 🚦 CI/CD Integration

### GitHub Actions

```yaml
- name: Run Playwright Tests
  run: |
    cd .codemie/tasklite1
    npm ci
    npx playwright install --with-deps
    npm run test:playwright
```

### Upload Reports

```yaml
- uses: actions/upload-artifact@v3
  if: always()
  with:
    name: playwright-report
    path: .codemie/tasklite1/tests/reports/
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| `TRACEABILITY_MATRIX.md` | Requirements coverage mapping |
| `tests/features/*.feature` | Gherkin BDD scenarios |
| `playwright.config.ts` | Playwright configuration |

---

## 🎓 Test Execution Workflow

```
1. Developer pushes code
   ↓
2. CI/CD triggers tests
   ↓
3. Playwright starts TaskLite server
   ↓
4. Run API tests (57 scenarios)
   ↓
5. Run UI tests (15 scenarios)
   ↓
6. Generate reports
   ↓
7. Upload artifacts
   ↓
8. Notify team (Slack/Email)
   ↓
9. QA reviews results
   ↓
10. Log bugs for real defects
```

---

## 🏆 Success Metrics (From Epic)

| Metric | Target | Coverage |
|--------|--------|----------|
| Zero string-interpolated SQL | ✅ | Covered by security tests |
| Invalid inputs return 4xx | ✅ | 15 negative test scenarios |
| DB errors return 5xx | ✅ | Error handling tests |
| Automated tests pass | ✅ | 72 scenarios implemented |

---

## 🔗 Related Jira Issues

- **Epic**: [EPMCDMETST-75202](https://jiraeu.epam.com/browse/EPMCDMETST-75202)
- **Stories**: (linked in traceability matrix)

---

## 👥 Team & Contact

- **QA Automation Engineer**: AI Agent (CodeMie)
- **Epic Owner**: Product Team
- **Framework**: Playwright + TypeScript
- **Methodology**: BDD (Gherkin) + Page Object Model

---

## 🔄 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-01-XX | Initial test suite implementation |
|  |  | - 72 test scenarios |
|  |  | - API + UI coverage |
|  |  | - Gherkin features |
|  |  | - Traceability matrix |

---

## 📌 Quick Reference

### Must-Run Before Deployment
```bash
npm run test:smoke
```

### Must-Run Before Release
```bash
npm run test:playwright
```

### View Latest Results
```bash
npm run test:report
```

---

**🎯 Goal**: Ensure TaskLite is secure, validated, and stable through comprehensive automated testing.

**Epic**: EPMCDMETST-75202  
**Status**: ✅ Ready for Execution  
**Last Updated**: 2025-01-XX
