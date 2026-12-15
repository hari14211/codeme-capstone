@EPMCDMETST-75202 @ui @e2e @smoke
Feature: TaskLite UI - Task Management
  As a TaskLite user
  I want to manage my tasks through the web interface
  So that I can easily track my work

  Background:
    Given I am on the TaskLite home page
    And the task list is empty

  @positive @ui
  Scenario: Add a new task through the UI
    When I enter "Buy groceries" in the task input field
    And I click the "Add Task" button
    Then I should see "Buy groceries" in the task list
    And the task input field should be cleared

  @positive @ui
  Scenario: Add multiple tasks
    When I add the following tasks through the UI:
      | title                |
      | Write documentation  |
      | Review pull request  |
      | Deploy to production |
    Then I should see 3 tasks in the list
    And all tasks should be visible

  @positive @ui
  Scenario: Mark a task as complete
    Given I have added a task "Complete assignment"
    When I click the "Done" button for "Complete assignment"
    Then the task should be marked as "(done)"
    And the task should remain in the list

  @positive @ui
  Scenario: Delete a task
    Given I have added a task "Delete me"
    When I click the "Delete" button for "Delete me"
    Then the task "Delete me" should be removed from the list
    And the task count should decrease by 1

  @positive @ui
  Scenario: Complete and delete workflow
    Given I have added a task "Workflow test"
    When I click the "Done" button for "Workflow test"
    And I click the "Delete" button for "Workflow test"
    Then the task list should be empty

  @negative @ui
  Scenario: Attempt to add task with empty title
    When I click the "Add Task" button without entering a title
    Then no new task should be added
    And the task list should remain empty

  @negative @ui
  Scenario: Attempt to add task with whitespace only
    When I enter "   " in the task input field
    And I click the "Add Task" button
    Then no new task should be added
    And the task list should remain empty

  @ui @accessibility
  Scenario: UI elements are properly labeled
    When I inspect the page elements
    Then the task input field should have an appropriate label or placeholder
    And all buttons should have descriptive text
    And the task list should be properly structured

  @ui @edge
  Scenario: Add task with special characters
    When I enter "Task with <>&\"' characters" in the task input field
    And I click the "Add Task" button
    Then I should see "Task with <>&\"' characters" in the task list
    And special characters should be displayed correctly

  @ui @edge
  Scenario: Add task with very long title
    When I enter a 500-character title in the task input field
    And I click the "Add Task" button
    Then the task should be added successfully
    And the long title should be displayed properly

  @ui @persistence
  Scenario: Tasks persist after page refresh
    Given I have added tasks:
      | title      |
      | Task A     |
      | Task B     |
      | Task C     |
    When I refresh the page
    Then all 3 tasks should still be visible
    And the task order should be preserved

  @ui @persistence
  Scenario: Completed task status persists after refresh
    Given I have added a task "Persist test"
    And I have marked "Persist test" as complete
    When I refresh the page
    Then "Persist test" should still be marked as "(done)"

  @ui @interaction
  Scenario: Multiple operations in sequence
    When I add "Task 1"
    And I add "Task 2"
    And I add "Task 3"
    And I mark "Task 2" as complete
    And I delete "Task 1"
    Then I should see 2 tasks in the list
    And "Task 2" should be marked as complete
    And "Task 3" should be incomplete

  @ui @visual
  Scenario: Task list displays correctly when empty
    Given the task list is empty
    Then the page should load successfully
    And the UI should be functional
    And the input field and add button should be visible

  @ui @visual
  Scenario: Completed tasks are visually distinguished
    Given I have added "Task A" and "Task B"
    When I mark "Task A" as complete
    Then "Task A" should have "(done)" indicator
    And "Task B" should not have "(done)" indicator
