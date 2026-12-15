import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object Model for TaskLite UI
 * Encapsulates UI interactions and element selectors
 */
export class TaskPage {
  readonly page: Page;
  readonly taskInput: Locator;
  readonly addButton: Locator;
  readonly taskList: Locator;

  constructor(page: Page) {
    this.page = page;
    this.taskInput = page.locator('#title');
    this.addButton = page.locator('button:has-text("Add Task")');
    this.taskList = page.locator('#list');
  }

  /**
   * Navigate to TaskLite home page
   */
  async goto() {
    await this.page.goto('/');
    await expect(this.taskInput).toBeVisible();
    await expect(this.addButton).toBeVisible();
  }

  /**
   * Add a task through the UI
   */
  async addTask(title: string) {
    await this.taskInput.fill(title);
    await this.addButton.click();
    // Wait for the task to appear in the list
    await this.page.waitForTimeout(500); // Allow for API call
  }

  /**
   * Get all task items
   */
  async getTaskItems(): Promise<Locator[]> {
    const items = await this.taskList.locator('li').all();
    return items;
  }

  /**
   * Get task count
   */
  async getTaskCount(): Promise<number> {
    const items = await this.getTaskItems();
    return items.length;
  }

  /**
   * Check if task exists in the list
   */
  async taskExists(title: string): Promise<boolean> {
    const taskLocator = this.taskList.locator('li', { hasText: title });
    const count = await taskLocator.count();
    return count > 0;
  }

  /**
   * Check if task is marked as complete
   */
  async isTaskComplete(title: string): Promise<boolean> {
    const taskLocator = this.taskList.locator('li', { hasText: title });
    const text = await taskLocator.textContent();
    return text?.includes('(done)') || false;
  }

  /**
   * Click the "Done" button for a specific task
   */
  async markTaskComplete(title: string) {
    const taskItem = this.taskList.locator('li', { hasText: title });
    const doneButton = taskItem.locator('button:has-text("Done")');
    await doneButton.click();
    await this.page.waitForTimeout(500); // Allow for API call
  }

  /**
   * Click the "Delete" button for a specific task
   */
  async deleteTask(title: string) {
    const taskItem = this.taskList.locator('li', { hasText: title });
    const deleteButton = taskItem.locator('button:has-text("Delete")');
    await deleteButton.click();
    await this.page.waitForTimeout(500); // Allow for API call
  }

  /**
   * Get the text of a specific task item
   */
  async getTaskText(title: string): Promise<string | null> {
    const taskItem = this.taskList.locator('li', { hasText: title });
    return await taskItem.textContent();
  }

  /**
   * Check if task list is empty
   */
  async isTaskListEmpty(): Promise<boolean> {
    const count = await this.getTaskCount();
    return count === 0;
  }

  /**
   * Verify task input is cleared
   */
  async verifyInputCleared() {
    await expect(this.taskInput).toHaveValue('');
  }

  /**
   * Add multiple tasks
   */
  async addMultipleTasks(titles: string[]) {
    for (const title of titles) {
      await this.addTask(title);
    }
  }

  /**
   * Get all task titles from the UI
   */
  async getAllTaskTitles(): Promise<string[]> {
    const items = await this.getTaskItems();
    const titles: string[] = [];
    
    for (const item of items) {
      const text = await item.textContent();
      if (text) {
        // Remove " Done Delete" suffix and "(done)" marker
        const cleanTitle = text
          .replace(/ Done Delete$/, '')
          .replace(/ \(done\)/, '')
          .trim();
        titles.push(cleanTitle);
      }
    }
    
    return titles;
  }

  /**
   * Wait for task list to load
   */
  async waitForTaskListToLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Refresh the page
   */
  async refresh() {
    await this.page.reload();
    await this.waitForTaskListToLoad();
  }

  /**
   * Verify page loaded successfully
   */
  async verifyPageLoaded() {
    await expect(this.page).toHaveTitle(/TaskLite/i);
    await expect(this.taskInput).toBeVisible();
    await expect(this.addButton).toBeVisible();
    await expect(this.taskList).toBeVisible();
  }

  /**
   * Get button for a specific task
   */
  getTaskButton(title: string, buttonText: 'Done' | 'Delete'): Locator {
    const taskItem = this.taskList.locator('li', { hasText: title });
    return taskItem.locator(`button:has-text("${buttonText}")`);
  }

  /**
   * Verify task has both Done and Delete buttons
   */
  async verifyTaskHasButtons(title: string) {
    const doneButton = this.getTaskButton(title, 'Done');
    const deleteButton = this.getTaskButton(title, 'Delete');
    await expect(doneButton).toBeVisible();
    await expect(deleteButton).toBeVisible();
  }
}
