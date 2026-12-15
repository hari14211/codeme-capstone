@EPMCDMETST-75202 @api @smoke @persistence
Feature: TaskLite API - Data Persistence
  As a TaskLite user
  I want my tasks to persist across server restarts
  So that I don't lose my data

  Background:
    Given the TaskLite API is running
    And the task store is empty

  @persistence @critical
  Scenario: Tasks persist after server restart
    Given I have created a task with title "Persistent task"
    When I restart the TaskLite server
    And I send a GET request to "/api/tasks"
    Then the response status should be 200
    And the task "Persistent task" should still exist

  @persistence
  Scenario: Task IDs are never reused after deletion
    Given I have created tasks with titles:
      | title   |
      | Task 1  |
      | Task 2  |
      | Task 3  |
    When I delete the task with id 2
    And I create a new task with title "Task 4"
    Then the new task should have id 4
    And id 2 should never be reused

  @persistence
  Scenario: Task completion status persists
    Given I have created a task with title "Complete me" with id 1
    When I mark task 1 as complete
    And I restart the TaskLite server
    And I send a GET request to "/api/tasks"
    Then task 1 should still be marked as completed

  @persistence
  Scenario: Multiple tasks persist correctly
    Given I have created 10 tasks with different titles
    When I restart the TaskLite server
    And I send a GET request to "/api/tasks"
    Then all 10 tasks should still exist
    And all task properties should be preserved

  @persistence @edge
  Scenario: Empty task list persists
    Given the task store is empty
    When I restart the TaskLite server
    And I send a GET request to "/api/tasks"
    Then the response body should be an empty array

  @persistence
  Scenario: ID counter persists across restarts
    Given I have created a task with title "Task A" with id 1
    When I restart the TaskLite server
    And I create a new task with title "Task B"
    Then the new task should have id 2
    And the ID sequence should continue correctly

  @concurrency
  Scenario: Handle concurrent task creation
    When I send 5 concurrent POST requests to create tasks
    Then all 5 tasks should be created successfully
    And all tasks should have unique IDs
    And no ID conflicts should occur

  @data-integrity
  Scenario: Verify tasks.json file integrity
    Given I have created a task with title "Test task"
    Then the tasks.json file should exist
    And the tasks.json file should contain valid JSON
    And the task data should match the API response

  @data-integrity
  Scenario: Recover from corrupted tasks.json
    Given the tasks.json file is corrupted
    When I restart the TaskLite server
    Then the server should handle the error gracefully
    And the API should remain operational
