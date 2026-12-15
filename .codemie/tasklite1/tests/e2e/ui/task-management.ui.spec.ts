/**
 * TaskLite UI Tests - Task Management
 * Epic: EPMCDMETST-75202
 * Feature: ui-task-management.feature
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../pages/TaskPage';

test.describe('TaskLite UI - Task Management (@EPMCDMETST-75202 @ui @e2e @smoke)', () => {
  let taskPage: TaskPage;

  test.beforeEach(async ({ page }) => {
    taskPage = new TaskPage(page);
    await taskPage.goto();
  });

  test('Add a new task through the UI (@positive @smoke)', async ({ page }) => {
    await taskPage.addTask('Buy groceries');
    
    const exists = await taskPage.taskExists('Buy groceries');
    expect(exists).toBe(true);
    
    await taskPage.verifyInputCleared();
  });

  test('Add multiple tasks (@positive)', async ({ page }) => {
    const tasks = ['Write documentation', 'Review pull request', 'Deploy to production'];
    await taskPage.addMultipleTasks(tasks);
    
    const count = await taskPage.getTaskCount();
    expect(count).toBe(3);
    
    for (const title of tasks) {
      const exists = await taskPage.taskExists(title);
      expect(exists).toBe(true);
    }
  });

  test('Mark a task as complete (@positive @smoke)', async ({ page }) => {
    await taskPage.addTask('Complete assignment');
    await taskPage.markTaskComplete('Complete assignment');
    
    const isComplete = await taskPage.isTaskComplete('Complete assignment');
    expect(isComplete).toBe(true);
  });

  test('Delete a task (@positive @smoke)', async ({ page }) => {
    await taskPage.addTask('Delete me');
    
    let exists = await taskPage.taskExists('Delete me');
    expect(exists).toBe(true);
    
    await taskPage.deleteTask('Delete me');
    
    exists = await taskPage.taskExists('Delete me');
    expect(exists).toBe(false);
  });

  test('Complete and delete workflow (@positive)', async ({ page }) => {
    await taskPage.addTask('Workflow test');
    await taskPage.markTaskComplete('Workflow test');
    await taskPage.deleteTask('Workflow test');
    
    const isEmpty = await taskPage.isTaskListEmpty();
    expect(isEmpty).toBe(true);
  });

  test('Attempt to add task with empty title (@negative)', async ({ page }) => {
    const initialCount = await taskPage.getTaskCount();
    
    // Try to add empty task
    await taskPage.addButton.click();
    
    const finalCount = await taskPage.getTaskCount();
    expect(finalCount).toBe(initialCount);
  });

  test('Attempt to add task with whitespace only (@negative)', async ({ page }) => {
    const initialCount = await taskPage.getTaskCount();
    
    await taskPage.taskInput.fill('   ');
    await taskPage.addButton.click();
    
    const finalCount = await taskPage.getTaskCount();
    expect(finalCount).toBe(initialCount);
  });

  test('Add task with special characters (@edge)', async ({ page }) => {
    const specialTitle = 'Task with <>&"\' characters';
    await taskPage.addTask(specialTitle);
    
    const exists = await taskPage.taskExists(specialTitle);
    expect(exists).toBe(true);
  });

  test('Add task with very long title (@edge)', async ({ page }) => {
    const longTitle = 'A'.repeat(500);
    await taskPage.addTask(longTitle);
    
    // Check if at least part of the title is visible
    const count = await taskPage.getTaskCount();
    expect(count).toBe(1);
  });

  test('Tasks persist after page refresh (@persistence)', async ({ page }) => {
    const tasks = ['Task A', 'Task B', 'Task C'];
    await taskPage.addMultipleTasks(tasks);
    
    await taskPage.refresh();
    
    const count = await taskPage.getTaskCount();
    expect(count).toBe(3);
    
    for (const title of tasks) {
      const exists = await taskPage.taskExists(title);
      expect(exists).toBe(true);
    }
  });

  test('Completed task status persists after refresh (@persistence)', async ({ page }) => {
    await taskPage.addTask('Persist test');
    await taskPage.markTaskComplete('Persist test');
    
    await taskPage.refresh();
    
    const isComplete = await taskPage.isTaskComplete('Persist test');
    expect(isComplete).toBe(true);
  });

  test('Multiple operations in sequence (@interaction)', async ({ page }) => {
    await taskPage.addTask('Task 1');
    await taskPage.addTask('Task 2');
    await taskPage.addTask('Task 3');
    
    await taskPage.markTaskComplete('Task 2');
    await taskPage.deleteTask('Task 1');
    
    const count = await taskPage.getTaskCount();
    expect(count).toBe(2);
    
    const task2Complete = await taskPage.isTaskComplete('Task 2');
    expect(task2Complete).toBe(true);
    
    const task3Complete = await taskPage.isTaskComplete('Task 3');
    expect(task3Complete).toBe(false);
  });

  test('Task list displays correctly when empty (@visual)', async ({ page }) => {
    await taskPage.verifyPageLoaded();
    
    const isEmpty = await taskPage.isTaskListEmpty();
    expect(isEmpty).toBe(true);
    
    await expect(taskPage.taskInput).toBeVisible();
    await expect(taskPage.addButton).toBeVisible();
  });

  test('Completed tasks are visually distinguished (@visual)', async ({ page }) => {
    await taskPage.addTask('Task A');
    await taskPage.addTask('Task B');
    
    await taskPage.markTaskComplete('Task A');
    
    const taskAComplete = await taskPage.isTaskComplete('Task A');
    const taskBComplete = await taskPage.isTaskComplete('Task B');
    
    expect(taskAComplete).toBe(true);
    expect(taskBComplete).toBe(false);
  });

  test('UI elements are properly accessible (@accessibility)', async ({ page }) => {
    await expect(taskPage.taskInput).toBeVisible();
    await expect(taskPage.taskInput).toBeEnabled();
    await expect(taskPage.addButton).toBeVisible();
    await expect(taskPage.addButton).toBeEnabled();
    await expect(taskPage.taskList).toBeVisible();
    
    // Check for input ID (used for label association)
    const inputId = await taskPage.taskInput.getAttribute('id');
    expect(inputId).toBe('title');
  });

  test('Task buttons are functional after adding task (@interaction)', async ({ page }) => {
    await taskPage.addTask('Button test');
    
    await taskPage.verifyTaskHasButtons('Button test');
    
    const doneButton = taskPage.getTaskButton('Button test', 'Done');
    const deleteButton = taskPage.getTaskButton('Button test', 'Delete');
    
    await expect(doneButton).toBeEnabled();
    await expect(deleteButton).toBeEnabled();
  });

  test('Can add task after deleting all tasks (@edge)', async ({ page }) => {
    await taskPage.addTask('Task 1');
    await taskPage.deleteTask('Task 1');
    
    let isEmpty = await taskPage.isTaskListEmpty();
    expect(isEmpty).toBe(true);
    
    // Should be able to add again
    await taskPage.addTask('Task 2');
    
    isEmpty = await taskPage.isTaskListEmpty();
    expect(isEmpty).toBe(false);
    
    const count = await taskPage.getTaskCount();
    expect(count).toBe(1);
  });
});
