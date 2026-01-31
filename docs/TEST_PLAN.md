# OpenLingo - Test Plan & Verification Criteria

**Document Version:** 1.0  
**Date:** February 2026  
**Status:** Active

---

## 1. Introduction

### 1.1 Purpose
This document defines the test strategy, test plan, verification criteria, and acceptance criteria for the OpenLingo language learning platform.

### 1.2 Scope
- Unit testing for business logic
- Integration testing for API endpoints
- End-to-end testing for critical user flows
- Performance testing for scalability requirements
- Security testing for authentication and data protection
- Accessibility testing for compliance

### 1.3 References
- [SRS.md](./SRS.md) - System Requirements Specification
- [SWDD.md](./SWDD.md) - Software Design Document

---

## 2. Test Strategy

### 2.1 Testing Levels

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         TEST PYRAMID                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│                           ┌───────────┐                                │
│                           │    E2E    │  5-10 tests                    │
│                           │  (Manual  │  Critical flows                │
│                           │   + Auto) │                                │
│                          ┌┴───────────┴┐                               │
│                          │ Integration │  50-100 tests                 │
│                          │    Tests    │  API endpoints                │
│                         ┌┴─────────────┴┐                              │
│                         │  Unit Tests   │  500+ tests                  │
│                         │               │  Business logic              │
│                         └───────────────┘                              │
│                                                                         │
│  Coverage Targets:                                                      │
│  - Unit Tests: 80%+ line coverage                                      │
│  - Integration: All API endpoints                                      │
│  - E2E: All critical user journeys                                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Testing Tools

| Category | Tool | Purpose |
|----------|------|---------|
| Unit Testing | Vitest | Fast unit tests with TypeScript support |
| Integration | Supertest | HTTP assertion library |
| E2E (Web) | Playwright | Cross-browser E2E testing |
| E2E (Mobile) | Detox/Maestro | Mobile E2E testing |
| Performance | k6 | Load testing |
| Security | OWASP ZAP | Security scanning |
| Accessibility | axe-core | A11y testing |
| Coverage | c8/Istanbul | Code coverage |

### 2.3 Test Environments

| Environment | Purpose | Data |
|-------------|---------|------|
| Local | Developer testing | Local DB, mock services |
| CI | Automated testing | Ephemeral DB, mocked externals |
| Staging | Pre-production validation | Copy of production, sanitized |
| Production | Smoke tests only | Real data (read-only tests) |

---

## 3. Unit Test Specifications

### 3.1 FSRS Algorithm Tests

#### Test Suite: FSRS Engine

| Test ID | Test Case | Input | Expected Output | Priority |
|---------|-----------|-------|-----------------|----------|
| FSRS-001 | New card with Good rating | new card, Rating.Good | state='review', stability>0 | High |
| FSRS-002 | New card with Again rating | new card, Rating.Again | state='learning', lapses=1 | High |
| FSRS-003 | Review card recall success | review card 1 day overdue, Rating.Good | stability increased | High |
| FSRS-004 | Review card lapse | review card, Rating.Again | lapses++, state='relearning' | High |
| FSRS-005 | Difficulty bounds | extreme ratings | difficulty in [1, 10] | Medium |
| FSRS-006 | Stability calculation | various inputs | matches formula output | High |
| FSRS-007 | Interval calculation | stability values | positive integer days | Medium |
| FSRS-008 | Maximum interval | high stability | capped at maximumInterval | Low |

```typescript
// Example test implementation
describe('FSRS-001: New card with Good rating', () => {
  it('should transition to review state with positive stability', () => {
    const engine = new FSRSEngine();
    const newCard: FSRSCard = {
      difficulty: 0,
      stability: 0,
      lastReview: null,
      reps: 0,
      lapses: 0,
      state: 'new'
    };
    
    const result = engine.nextState(newCard, Rating.Good);
    
    expect(result.state).toBe('review');
    expect(result.stability).toBeGreaterThan(0);
    expect(result.reps).toBe(1);
    expect(result.lapses).toBe(0);
    expect(result.lastReview).toBeInstanceOf(Date);
  });
});
```

### 3.2 XP Calculation Tests

| Test ID | Test Case | Input | Expected Output | Priority |
|---------|-----------|-------|-----------------|----------|
| XP-001 | Base XP award | lesson complete, score=80 | baseXP=10 | High |
| XP-002 | Perfect score bonus | score=100 | bonus +5 XP | High |
| XP-003 | Streak bonus week 1 | streak=7 | bonus +1 XP | Medium |
| XP-004 | Streak bonus cap | streak=100 | bonus capped at 50% | Medium |
| XP-005 | Daily goal completion | crosses daily threshold | bonus +10 XP | High |
| XP-006 | Combined bonuses | perfect + streak + goal | all bonuses applied | Medium |

### 3.3 Hearts System Tests

| Test ID | Test Case | Input | Expected Output | Priority |
|---------|-----------|-------|-----------------|----------|
| HRT-001 | Consume heart | hearts=5 | hearts=4 | High |
| HRT-002 | Out of hearts | hearts=1 | hearts=0, isOutOfHearts=true | High |
| HRT-003 | Cannot go negative | hearts=0 | hearts=0 | High |
| HRT-004 | Refill hearts | hearts=2 | hearts=5 | Medium |
| HRT-005 | Heart regeneration | 30min elapsed | +1 heart | Medium |
| HRT-006 | Regen cap | 3hr elapsed, hearts=3 | hearts=5 (not 9) | Medium |

### 3.4 Streak Management Tests

| Test ID | Test Case | Input | Expected Output | Priority |
|---------|-----------|-------|-----------------|----------|
| STR-001 | First practice | no history | streak=1 | High |
| STR-002 | Consecutive day | practiced yesterday | streak++ | High |
| STR-003 | Same day | practiced today | streak unchanged | High |
| STR-004 | Missed day | 2 days since last | streak=1 (reset) | High |
| STR-005 | Streak freeze used | 2 days, has freeze | streak maintained | Medium |
| STR-006 | Longest streak update | new streak > longest | longestStreak updated | Medium |

### 3.5 Answer Validation Tests

| Test ID | Test Case | Input | Expected Output | Priority |
|---------|-----------|-------|-----------------|----------|
| ANS-001 | SELECT correct | correct option selected | correct=true, score=100 | High |
| ANS-002 | SELECT incorrect | wrong option | correct=false, score=0 | High |
| ANS-003 | TYPE exact match | "el hombre" | correct=true, score=100 | High |
| ANS-004 | TYPE case insensitive | "El Hombre" | correct=true | High |
| ANS-005 | TYPE minor typo | "el homre" | correct=true, score=80 | Medium |
| ANS-006 | TYPE major error | "la mujer" | correct=false | High |
| ANS-007 | ASSIST correct order | [el, hombre] | correct=true | High |
| ANS-008 | ASSIST wrong order | [hombre, el] | correct=false | High |

---

## 4. Integration Test Specifications

### 4.1 Authentication API Tests

| Test ID | Endpoint | Method | Test Case | Expected Response | Priority |
|---------|----------|--------|-----------|-------------------|----------|
| AUTH-001 | /auth/register | POST | Valid registration | 201, user object | High |
| AUTH-002 | /auth/register | POST | Duplicate email | 409 Conflict | High |
| AUTH-003 | /auth/register | POST | Invalid email format | 400 Validation | High |
| AUTH-004 | /auth/register | POST | Weak password | 400 Validation | Medium |
| AUTH-005 | /auth/login | POST | Valid credentials | 200, tokens | High |
| AUTH-006 | /auth/login | POST | Invalid password | 401 Unauthorized | High |
| AUTH-007 | /auth/login | POST | Non-existent user | 401 Unauthorized | High |
| AUTH-008 | /auth/refresh | POST | Valid refresh token | 200, new tokens | High |
| AUTH-009 | /auth/refresh | POST | Expired token | 401 Unauthorized | High |
| AUTH-010 | /auth/logout | POST | Valid session | 200, session cleared | Medium |

### 4.2 Course API Tests

| Test ID | Endpoint | Method | Test Case | Expected Response | Priority |
|---------|----------|--------|-----------|-------------------|----------|
| CRS-001 | /courses | GET | List all courses | 200, array of courses | High |
| CRS-002 | /courses/:id | GET | Get existing course | 200, course object | High |
| CRS-003 | /courses/:id | GET | Non-existent course | 404 Not Found | High |
| CRS-004 | /courses/:id/units | GET | Get units with lessons | 200, nested structure | High |
| CRS-005 | /courses/:id/units | GET | Authenticated - shows progress | 200, includes progress | High |

### 4.3 Lesson API Tests

| Test ID | Endpoint | Method | Test Case | Expected Response | Priority |
|---------|----------|--------|-----------|-------------------|----------|
| LES-001 | /lessons/:id | GET | Get lesson with challenges | 200, challenges array | High |
| LES-002 | /lessons/:id | GET | Locked lesson | 403 Forbidden | High |
| LES-003 | /lessons/:id/complete | POST | Complete with score | 200, XP calculated | High |
| LES-004 | /lessons/:id/complete | POST | Already completed | 200, reduced XP | Medium |
| LES-005 | /lessons/:id/complete | POST | Unauthenticated | 401 Unauthorized | High |

### 4.4 Challenge API Tests

| Test ID | Endpoint | Method | Test Case | Expected Response | Priority |
|---------|----------|--------|-----------|-------------------|----------|
| CHL-001 | /challenges/:id/answer | POST | Correct answer | 200, correct=true | High |
| CHL-002 | /challenges/:id/answer | POST | Wrong answer | 200, correct=false, hearts-- | High |
| CHL-003 | /challenges/:id/answer | POST | Out of hearts | 403, isOutOfHearts=true | High |
| CHL-004 | /challenges/:id/answer | POST | Invalid challenge | 404 Not Found | Medium |

### 4.5 User Progress API Tests

| Test ID | Endpoint | Method | Test Case | Expected Response | Priority |
|---------|----------|--------|-----------|-------------------|----------|
| PRG-001 | /user-progress | GET | Get progress | 200, progress object | High |
| PRG-002 | /user-progress | GET | No progress yet | 200, default values | High |
| PRG-003 | /user-progress | POST | Update active course | 200, updated progress | High |
| PRG-004 | /user-progress | POST | Set daily goal | 200, dailyGoalXp updated | Medium |
| PRG-005 | /user-progress/refill-hearts | POST | Refill hearts | 200, hearts=maxHearts | Medium |

---

## 5. End-to-End Test Specifications

### 5.1 Critical User Journeys

#### Journey 1: New User Onboarding

```gherkin
Feature: New User Onboarding
  As a new user
  I want to register and start learning
  So that I can begin my language journey

  Scenario: Successful onboarding flow
    Given I am on the landing page
    When I click "Get Started"
    And I fill in my email and password
    And I click "Create Account"
    Then I should see the course selection page
    
    When I select "Spanish"
    Then I should see Unit 1 of Spanish
    
    When I click on Lesson 1
    Then I should see the first challenge
    
    When I complete all challenges correctly
    Then I should see the completion screen
    And I should see "You earned 10 XP"
    And my progress should be saved
```

#### Journey 2: Daily Practice Session

```gherkin
Feature: Daily Practice
  As a returning user
  I want to maintain my streak
  So that I stay motivated

  Scenario: Maintaining streak with practice
    Given I am logged in
    And my current streak is 5 days
    And I have not practiced today
    When I complete a lesson
    Then my streak should be 6 days
    And I should see a streak animation
    
  Scenario: Losing streak after missing a day
    Given I am logged in
    And my last practice was 2 days ago
    When I complete a lesson
    Then my streak should reset to 1
    And I should see "Streak lost" message
```

#### Journey 3: Hearts and Mistakes

```gherkin
Feature: Hearts System
  As a learner
  I want to be challenged but not blocked
  So that I can learn from mistakes

  Scenario: Using hearts on wrong answers
    Given I have 5 hearts
    When I answer a challenge incorrectly
    Then I should have 4 hearts
    And I should see the correct answer
    
  Scenario: Running out of hearts
    Given I have 1 heart
    When I answer incorrectly
    Then I should see "Out of hearts" screen
    And I should see options to refill
    
  Scenario: Hearts regenerate over time
    Given I have 3 hearts
    And I wait 30 minutes
    Then I should have 4 hearts
```

### 5.2 E2E Test Implementation

```typescript
// Playwright E2E test example
import { test, expect } from '@playwright/test';

test.describe('New User Onboarding', () => {
  test('should complete registration and first lesson', async ({ page }) => {
    // Navigate to landing
    await page.goto('/');
    await expect(page).toHaveTitle(/OpenLingo/);
    
    // Click Get Started
    await page.click('text=Get Started');
    await expect(page).toHaveURL(/register/);
    
    // Fill registration form
    await page.fill('[name=email]', `test-${Date.now()}@example.com`);
    await page.fill('[name=password]', 'SecurePassword123!');
    await page.click('button[type=submit]');
    
    // Should redirect to course selection
    await expect(page).toHaveURL(/courses/);
    
    // Select Spanish course
    await page.click('text=Spanish');
    await expect(page).toHaveURL(/learn/);
    
    // Start first lesson
    await page.click('[data-testid=lesson-1]');
    await expect(page).toHaveURL(/lesson\/\d+/);
    
    // Complete challenges (simplified)
    for (let i = 0; i < 5; i++) {
      const correctOption = page.locator('[data-correct=true]');
      await correctOption.click();
      await page.click('text=Check');
      await page.click('text=Continue');
    }
    
    // Verify completion
    await expect(page.locator('text=Lesson Complete')).toBeVisible();
    await expect(page.locator('text=You earned')).toBeVisible();
  });
});
```

---

## 6. Performance Test Specifications

### 6.1 Performance Requirements

| Metric | Target | Critical Threshold |
|--------|--------|-------------------|
| API Response Time (p95) | <200ms | <500ms |
| API Response Time (p99) | <500ms | <1000ms |
| Throughput | 1000 req/s | 500 req/s |
| Error Rate | <0.1% | <1% |
| Concurrent Users | 10,000 | 5,000 |

### 6.2 Load Test Scenarios

```javascript
// k6 load test script
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 100 },   // Ramp up
    { duration: '5m', target: 100 },   // Stay at 100 users
    { duration: '2m', target: 500 },   // Ramp to 500
    { duration: '5m', target: 500 },   // Stay at 500
    { duration: '2m', target: 1000 },  // Peak load
    { duration: '5m', target: 1000 },  // Sustained peak
    { duration: '2m', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<200', 'p(99)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';

export default function () {
  // Simulate user session
  const loginRes = http.post(`${BASE_URL}/api/v1/auth/login`, {
    email: 'loadtest@example.com',
    password: 'LoadTest123!',
  });
  
  check(loginRes, {
    'login succeeded': (r) => r.status === 200,
  });
  
  const token = loginRes.json('accessToken');
  const headers = { Authorization: `Bearer ${token}` };
  
  // Get courses
  const coursesRes = http.get(`${BASE_URL}/api/v1/courses`, { headers });
  check(coursesRes, {
    'courses loaded': (r) => r.status === 200,
  });
  
  sleep(1);
  
  // Get units
  const unitsRes = http.get(`${BASE_URL}/api/v1/units?courseId=1`, { headers });
  check(unitsRes, {
    'units loaded': (r) => r.status === 200,
  });
  
  sleep(1);
  
  // Get lesson
  const lessonRes = http.get(`${BASE_URL}/api/v1/lessons/1`, { headers });
  check(lessonRes, {
    'lesson loaded': (r) => r.status === 200,
  });
  
  sleep(2);
  
  // Submit answer
  const answerRes = http.post(
    `${BASE_URL}/api/v1/challenges/1/answer`,
    JSON.stringify({ answer: 1 }),
    { headers: { ...headers, 'Content-Type': 'application/json' } }
  );
  check(answerRes, {
    'answer submitted': (r) => r.status === 200,
  });
  
  sleep(1);
}
```

### 6.3 Stress Test Scenarios

| Scenario | Description | Duration | Expected Behavior |
|----------|-------------|----------|-------------------|
| Spike Test | Sudden 10x traffic | 5 min | Graceful degradation |
| Soak Test | Sustained high load | 2 hours | No memory leaks |
| Breaking Point | Increase until failure | Until break | Identify limits |

---

## 7. Security Test Specifications

### 7.1 Authentication Security Tests

| Test ID | Test Case | Method | Expected Result |
|---------|-----------|--------|-----------------|
| SEC-001 | SQL injection in login | POST malicious SQL | Sanitized, no injection |
| SEC-002 | Brute force login | 100 rapid attempts | Rate limited after 5 |
| SEC-003 | JWT tampering | Modified JWT | 401 Unauthorized |
| SEC-004 | Expired token usage | Old access token | 401 Unauthorized |
| SEC-005 | Session fixation | Reuse session after login | New session issued |
| SEC-006 | CSRF attack | Cross-origin POST | 403 Forbidden |

### 7.2 Authorization Security Tests

| Test ID | Test Case | Method | Expected Result |
|---------|-----------|--------|-----------------|
| SEC-007 | Access other user's data | GET /users/:otherId | 403 Forbidden |
| SEC-008 | Modify other's progress | POST to other user | 403 Forbidden |
| SEC-009 | Access admin endpoints | GET /admin/* | 403 Forbidden |
| SEC-010 | Privilege escalation | Modify role in request | Role unchanged |

### 7.3 Data Protection Tests

| Test ID | Test Case | Method | Expected Result |
|---------|-----------|--------|-----------------|
| SEC-011 | Password in logs | Check logs | Password redacted |
| SEC-012 | PII in response | Check API response | No sensitive data exposed |
| SEC-013 | HTTPS enforcement | HTTP request | Redirected to HTTPS |
| SEC-014 | Data export (GDPR) | Request export | All user data provided |
| SEC-015 | Data deletion (GDPR) | Request deletion | Account fully removed |

---

## 8. Accessibility Test Specifications

### 8.1 WCAG 2.1 Compliance

| Test ID | Criteria | Level | Test Method |
|---------|----------|-------|-------------|
| A11Y-001 | Keyboard navigation | A | Manual + axe |
| A11Y-002 | Focus indicators | A | Visual inspection |
| A11Y-003 | Color contrast (4.5:1) | AA | Contrast checker |
| A11Y-004 | Alt text for images | A | axe-core |
| A11Y-005 | Form labels | A | axe-core |
| A11Y-006 | Error identification | A | Manual testing |
| A11Y-007 | Screen reader compatibility | AA | VoiceOver/NVDA |
| A11Y-008 | Reduced motion support | AAA | prefers-reduced-motion |

### 8.2 Automated Accessibility Testing

```typescript
// axe-core integration with Playwright
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility', () => {
  test('home page should have no violations', async ({ page }) => {
    await page.goto('/');
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    
    expect(results.violations).toEqual([]);
  });
  
  test('lesson page should be keyboard navigable', async ({ page }) => {
    await page.goto('/lesson/1');
    
    // Tab through all interactive elements
    const focusableElements = await page.locator(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ).count();
    
    for (let i = 0; i < focusableElements; i++) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => document.activeElement?.tagName);
      expect(focused).not.toBe('BODY');
    }
  });
});
```

---

## 9. Test Data Management

### 9.1 Test Data Sets

| Data Set | Purpose | Records | Refresh Frequency |
|----------|---------|---------|-------------------|
| Seed Data | Development/CI | ~100 | On demand |
| Load Test Users | Performance testing | 10,000 | Weekly |
| Edge Cases | Boundary testing | ~50 | Per feature |
| Localization | Multi-language testing | 12 languages | Per release |

### 9.2 Test Data Generation

```typescript
// Test data factory
import { faker } from '@faker-js/faker';

export const UserFactory = {
  create: (overrides = {}) => ({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    displayName: faker.person.fullName(),
    createdAt: faker.date.past(),
    ...overrides
  }),
  
  createMany: (count: number, overrides = {}) =>
    Array.from({ length: count }, () => UserFactory.create(overrides))
};

export const ProgressFactory = {
  create: (userId: string, overrides = {}) => ({
    userId,
    activeCourseId: 1,
    hearts: faker.number.int({ min: 0, max: 5 }),
    points: faker.number.int({ min: 0, max: 10000 }),
    currentStreak: faker.number.int({ min: 0, max: 365 }),
    ...overrides
  })
};
```

---

## 10. Continuous Integration

### 10.1 CI Pipeline Stages

```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run test:unit
      - uses: codecov/codecov-action@v3
  
  integration-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run test:integration
  
  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
  
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm audit --audit-level=high
      - uses: zaproxy/action-baseline@v0.7.0
        with:
          target: 'http://localhost:5000'
```

### 10.2 Test Reporting

| Report Type | Tool | Location |
|-------------|------|----------|
| Unit Coverage | c8 | `coverage/` |
| Test Results | Vitest | `test-results/` |
| E2E Report | Playwright | `playwright-report/` |
| Performance | k6 | `k6-results/` |
| Security | ZAP | `zap-report/` |

---

## 11. Verification Matrix

### 11.1 Requirements Traceability

| Req ID | Requirement | Test IDs | Status |
|--------|-------------|----------|--------|
| UM-001 | User Registration | AUTH-001 to AUTH-004 | 🔴 Not Started |
| UM-002 | User Authentication | AUTH-005 to AUTH-010 | 🔴 Not Started |
| LS-002 | Challenge Types | ANS-001 to ANS-008 | 🔴 Not Started |
| LS-003 | Hearts System | HRT-001 to HRT-006 | 🔴 Not Started |
| SR-001 | FSRS Algorithm | FSRS-001 to FSRS-008 | 🔴 Not Started |
| GM-001 | XP System | XP-001 to XP-006 | 🔴 Not Started |
| GM-002 | Streak System | STR-001 to STR-006 | 🔴 Not Started |
| PF-001 | Response Time | PERF-* | 🔴 Not Started |
| SC-001 | Data Protection | SEC-011 to SEC-015 | 🔴 Not Started |
| AC-001 | Accessibility | A11Y-001 to A11Y-008 | 🔴 Not Started |

### 11.2 Acceptance Criteria Summary

| Feature | Acceptance Criteria | Test Coverage |
|---------|--------------------| --------------|
| Authentication | All auth tests pass, <1s login | AUTH-* |
| Learning Flow | Complete lesson in <5 min | E2E Journey 1 |
| Spaced Repetition | FSRS matches reference impl | FSRS-* |
| Gamification | XP, streaks calculated correctly | XP-*, STR-* |
| Performance | p95 <200ms, 1000 req/s | PERF-* |
| Security | No critical/high vulnerabilities | SEC-* |
| Accessibility | WCAG 2.1 AA compliance | A11Y-* |

---

## 12. Test Schedule

### 12.1 Sprint Testing Activities

| Phase | Duration | Activities |
|-------|----------|------------|
| Development | Ongoing | Unit tests written with code |
| Integration | Per PR | Integration tests run in CI |
| E2E | Daily | Automated E2E on staging |
| Performance | Weekly | Load tests on staging |
| Security | Bi-weekly | Automated security scans |
| Manual QA | Pre-release | Exploratory testing |

### 12.2 Release Criteria

- [ ] All unit tests pass (>80% coverage)
- [ ] All integration tests pass
- [ ] All E2E critical path tests pass
- [ ] Performance meets SLA targets
- [ ] No critical/high security vulnerabilities
- [ ] Accessibility audit passed
- [ ] Manual QA sign-off

---

*Document maintained by OpenLingo QA Team*
