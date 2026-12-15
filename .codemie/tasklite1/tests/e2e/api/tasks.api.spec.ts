/**
 * TaskLite API Tests - CRUD Operations
 * Epic: EPMCDMETST-75202
 * Feature: api-tasks-crud.feature
 */

import { test, expect } from '../fixtures/test-fixtures';

test.describe('TaskLite API - CRUD Operations (@EPMCDMETST-75202 @api @smoke)', () => {
  
  test('List tasks when store is empty (@positive)', async ({ apiContext, taskHelper }) => {
    const tasks = await taskHelper.getAllTasks();
    expect(tasks).toEqual([]);
  });

  test('Create a new task with valid title (@positive @smoke)', async ({ apiContext, taskHelper }) => {
    const task = await taskHelper.createTask('Buy groceries');
    
    expect(task).toHaveProperty('id');
    expect(task.id).toBeGreaterThan(0);
    expect(task.title).toBe('Buy groceries');
    expect(task.completed).toBe(false);
  });

  test('List tasks after creating one (@positive)', async ({ apiContext, taskHelper }) => {
    await taskHelper.createTask('Complete assignment');
    const tasks = await taskHelper.getAllTasks();
    
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('Complete assignment');
  });

  test('Create multiple tasks (@positive)', async ({ apiContext, taskHelper, testData }) => {
    const titles = ['Task 1', 'Task 2', 'Task 3'];
    await taskHelper.createMultipleTasks(titles);
    
    const tasks = await taskHelper.getAllTasks();
    expect(tasks).toHaveLength(3);
  });

  test('Mark task as complete (@positive @smoke)', async ({ apiContext, taskHelper }) => {
    const created = await taskHelper.createTask('Review code');
    const completed = await taskHelper.completeTask(created.id);
    
    expect(completed.id).toBe(created.id);
    expect(completed.title).toBe('Review code');
    expect(completed.completed).toBe(true);
  });

  test('Delete an existing task (@positive @smoke)', async ({ apiContext, taskHelper }) => {
    const created = await taskHelper.createTask('Delete me');
    await taskHelper.deleteTask(created.id);
    
    const exists = await taskHelper.taskExists(created.id);
    expect(exists).toBe(false);
  });

  test('Task IDs are deterministic and monotonic (@positive @smoke)', async ({ apiContext, taskHelper }) => {
    const task1 = await taskHelper.createTask('Task A');
    await taskHelper.deleteTask(task1.id);
    
    const task2 = await taskHelper.createTask('Task B');
    expect(task2.id).toBeGreaterThan(task1.id);
  });

  test('Create task without title returns 400 (@negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: {},
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Create task with empty title returns 400 (@negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: '' },
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Create task with whitespace-only title returns 400 (@negative @boundary)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: '   ' },
    });
    
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('title is required');
  });

  test('Mark non-existing task as complete returns 404 (@negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.put(`${baseURL}/api/tasks/999/complete`);
    
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.error).toBe('task not found');
  });

  test('Delete non-existing task returns 404 (@negative)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.delete(`${baseURL}/api/tasks/999`);
    
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.error).toBe('task not found');
  });

  test('Complete task with malformed ID (string) returns 404 (@negative @boundary)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.put(`${baseURL}/api/tasks/abc/complete`);
    
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.error).toBe('task not found');
  });

  test('Delete task with malformed ID (negative) returns 404 (@negative @boundary)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.delete(`${baseURL}/api/tasks/-1`);
    
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.error).toBe('task not found');
  });

  test('Delete task with malformed ID (zero) returns 404 (@negative @boundary)', async ({ apiContext }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.delete(`${baseURL}/api/tasks/0`);
    
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.error).toBe('task not found');
  });

  test('Create task with very long title (@edge)', async ({ apiContext, testData }) => {
    const longTitle = testData.longString(1000);
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: longTitle },
    });
    
    expect(response.status()).toBe(201);
    const task = await response.json();
    expect(task.title).toBe(longTitle);
  });

  test('Create task with special characters in title (@edge)', async ({ apiContext, testData }) => {
    const specialTitle = testData.specialCharsTitle();
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: specialTitle },
    });
    
    expect(response.status()).toBe(201);
    const task = await response.json();
    expect(task.title).toBe(specialTitle);
  });

  test('Title whitespace is trimmed (@positive)', async ({ apiContext, taskHelper }) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const response = await apiContext.post(`${baseURL}/api/tasks`, {
      data: { title: '  Task with spaces  ' },
    });
    
    expect(response.status()).toBe(201);
    const task = await response.json();
    expect(task.title).toBe('Task with spaces');
  });
});
