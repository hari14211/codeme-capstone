/**
 * TaskLite API Tests - Input Validation & Security
 * Epic: EPMCDMETST-75202
 * Feature: api-validation.feature
 */

import { test, expect } from '../fixtures/test-fixtures';

test.describe('TaskLite API - Input Validation & Security (@EPMCDMETST-75202 @api @security @validation)', () => {

  test('Prevent SQL injection in title (@security)', async ({ apiContext, taskHelper, testData }) => {
    const sqlPayload = testData.sqlInjectionPayload();
    const task = await taskHelper.createTask(sqlPayload);
    
    expect(task.title).toBe(sqlPayload);
    
    // Verify that tasks table still exists and other tasks can be created
    const normalTask = await taskHelper.createTask('Normal task after SQL injection attempt');
    expect(normalTask.id).toBeGreaterThan(task.id);
  });

  test('Prevent XSS in title (@security)', async ({ apiContext, taskHelper, testData }) => {
    const xssPayload = testData.xssPayload();
    const task = await taskHelper.createTask(xssPayload);
    
    // Title should be stored as-is (not executed)
    expect(task.title).toBe(xssPayload);
  });

  test('Reject task creation with null title (@validation @negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: null },
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Reject task creation with numeric title (@validation @negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: 12345 },
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Reject task creation with boolean title (@validation @negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: true },
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Reject task creation with array title (@validation @negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: ['task', 'title'] },
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Reject task creation with object title (@validation @negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: { name: 'task' } },
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Accept task with Unicode characters (@validation @boundary)', async ({ apiContext, testData }) => {
    const unicodeTitle = testData.unicodeTitle();
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: unicodeTitle },
    });
    
    expect(response.status()).toBe(201);
    const task = await response.json();
    expect(task.title).toBe(unicodeTitle);
  });

  test('Trim whitespace from title (@validation)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: '  Task with spaces  ' },
    });
    
    expect(response.status()).toBe(201);
    const task = await response.json();
    expect(task.title).toBe('Task with spaces');
    expect(task.title).not.toMatch(/^\s|\s$/);
  });

  test('Accept task with newline characters (@validation)', async ({ apiContext, testData }) => {
    const multilineTitle = testData.multilineTitle();
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: multilineTitle },
    });
    
    expect(response.status()).toBe(201);
    const task = await response.json();
    expect(task.title).toContain('\n');
  });

  test('Extra fields are ignored safely (@security)', async ({ apiContext, taskHelper }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: {
        title: 'Valid task',
        malicious: 'SELECT * FROM users',
        injection: true,
        completed: true, // User shouldn't be able to set this directly
      },
    });
    
    expect(response.status()).toBe(201);
    const task = await response.json();
    expect(task.title).toBe('Valid task');
    expect(task.completed).toBe(false); // Should be false by default
  });

  test.describe('Malformed ID Validation', () => {
    test('PUT /complete with string ID returns 404 (@validation @boundary)', async ({ apiContext, taskHelper }) => {
      await taskHelper.createTask('Test task');
      const baseURL = process.env.BASE_URL || 'http://localhost:3001';
      
      const response = await apiContext.put(`${baseURL}/api/tasks/abc/complete`);
      expect(response.status()).toBe(404);
      
      const body = await response.json();
      expect(body.error).toBe('task not found');
    });

    test('PUT /complete with negative ID returns 404 (@validation @boundary)', async ({ apiContext }) => {
      const baseURL = process.env.BASE_URL || 'http://localhost:3001';
      const response = await apiContext.put(`${baseURL}/api/tasks/-5/complete`);
      
      expect(response.status()).toBe(404);
      const body = await response.json();
      expect(body.error).toBe('task not found');
    });

    test('PUT /complete with zero ID returns 404 (@validation @boundary)', async ({ apiContext }) => {
      const baseURL = process.env.BASE_URL || 'http://localhost:3001';
      const response = await apiContext.put(`${baseURL}/api/tasks/0/complete`);
      
      expect(response.status()).toBe(404);
      const body = await response.json();
      expect(body.error).toBe('task not found');
    });

    test('DELETE with decimal ID returns 404 (@validation @boundary)', async ({ apiContext }) => {
      const baseURL = process.env.BASE_URL || 'http://localhost:3001';
      const response = await apiContext.delete(`${baseURL}/api/tasks/1.5`);
      
      expect(response.status()).toBe(404);
      const body = await response.json();
      expect(body.error).toBe('task not found');
    });
  });

  test('Handle malformed JSON gracefully (@error-handling)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    
    // Send malformed JSON (missing quotes around key)
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      headers: { 'Content-Type': 'application/json' },
      data: '{title: "Missing quotes"}', // Invalid JSON
      failOnStatusCode: false,
    });
    
    // Should return 400 or handle gracefully
    expect([400, 500]).toContain(response.status());
  });
});
