import { test as base, expect, APIRequestContext } from '@playwright/test';

/**
 * Custom test fixtures for TaskLite tests
 * Provides reusable helpers for API and UI testing
 */

export interface TaskLiteFixtures {
  apiContext: APIRequestContext;
  taskHelper: TaskHelper;
  testData: TestDataGenerator;
}

export class TaskHelper {
  constructor(private request: APIRequestContext, private baseURL: string) {}

  /**
   * Create a task via API
   */
  async createTask(title: string): Promise<{ id: number; title: string; completed: boolean }> {
    const response = await this.request.post(`${this.baseURL}/api/tasks`, {
      data: { title },
    });
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  /**
   * Get all tasks
   */
  async getAllTasks(): Promise<any[]> {
    const response = await this.request.get(`${this.baseURL}/api/tasks`);
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  /**
   * Mark task as complete
   */
  async completeTask(id: number): Promise<any> {
    const response = await this.request.put(`${this.baseURL}/api/tasks/${id}/complete`);
    expect(response.ok()).toBeTruthy();
    return await response.json();
  }

  /**
   * Delete a task
   */
  async deleteTask(id: number): Promise<void> {
    const response = await this.request.delete(`${this.baseURL}/api/tasks/${id}`);
    expect(response.ok()).toBeTruthy();
  }

  /**
   * Delete all tasks (cleanup)
   */
  async deleteAllTasks(): Promise<void> {
    const tasks = await this.getAllTasks();
    for (const task of tasks) {
      await this.deleteTask(task.id);
    }
  }

  /**
   * Create multiple tasks
   */
  async createMultipleTasks(titles: string[]): Promise<any[]> {
    const tasks = [];
    for (const title of titles) {
      const task = await this.createTask(title);
      tasks.push(task);
    }
    return tasks;
  }

  /**
   * Verify task exists
   */
  async taskExists(id: number): Promise<boolean> {
    const tasks = await this.getAllTasks();
    return tasks.some(task => task.id === id);
  }

  /**
   * Get task by ID
   */
  async getTaskById(id: number): Promise<any | null> {
    const tasks = await this.getAllTasks();
    return tasks.find(task => task.id === id) || null;
  }
}

export class TestDataGenerator {
  /**
   * Generate a random task title
   */
  randomTaskTitle(): string {
    return `Test Task ${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate multiple random task titles
   */
  randomTaskTitles(count: number): string[] {
    return Array.from({ length: count }, () => this.randomTaskTitle());
  }

  /**
   * Generate a long string of specified length
   */
  longString(length: number): string {
    return 'A'.repeat(length);
  }

  /**
   * Generate task title with special characters
   */
  specialCharsTitle(): string {
    return 'Task with <>&"\' special chars';
  }

  /**
   * Generate SQL injection payload
   */
  sqlInjectionPayload(): string {
    return "'; DROP TABLE tasks; --";
  }

  /**
   * Generate XSS payload
   */
  xssPayload(): string {
    return "<script>alert('XSS')</script>";
  }

  /**
   * Generate Unicode task title
   */
  unicodeTitle(): string {
    return '任务 📝 Задача タスク';
  }

  /**
   * Generate task title with newlines
   */
  multilineTitle(): string {
    return 'Line 1\nLine 2\nLine 3';
  }
}

// Extend Playwright's test with custom fixtures
export const test = base.extend<TaskLiteFixtures>({
  apiContext: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: process.env.BASE_URL || 'http://localhost:3001',
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
      },
    });
    await use(context);
    await context.dispose();
  },

  taskHelper: async ({ apiContext }, use) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3001';
    const helper = new TaskHelper(apiContext, baseURL);
    
    // Cleanup before tests
    await helper.deleteAllTasks();
    
    await use(helper);
    
    // Cleanup after tests
    await helper.deleteAllTasks();
  },

  testData: async ({}, use) => {
    await use(new TestDataGenerator());
  },
});

export { expect } from '@playwright/test';
