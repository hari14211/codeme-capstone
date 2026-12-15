@EPMCDMETST-75202 @api @smoke @regression
Feature: TaskLite API - CRUD Operations
  As a TaskLite API consumer
  I want to manage tasks via REST API
  So that I can create, read, update, and delete tasks

  Background:
    Given the TaskLite API is running
    And the task store is empty

  @positive
  Scenario: List tasks when store is empty
    When I send a GET request to "/api/tasks"
    Then the response status should be 200
    And the response body should be an empty array

  @positive
  Scenario: Create a new task with valid title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "Buy groceries"
      }
      """
    Then the response status should be 201
    And the response body should contain:
      | field     | value          |
      | id        | 1              |
      | title     | Buy groceries  |
      | completed | false          |

  @positive
  Scenario: List tasks after creating one
    Given I have created a task with title "Complete assignment"
    When I send a GET request to "/api/tasks"
    Then the response status should be 200
    And the response body should contain 1 task
    And task 1 should have title "Complete assignment"

  @positive
  Scenario: Create multiple tasks
    Given I have created a task with title "Task 1"
    And I have created a task with title "Task 2"
    And I have created a task with title "Task 3"
    When I send a GET request to "/api/tasks"
    Then the response status should be 200
    And the response body should contain 3 tasks

  @positive
  Scenario: Mark task as complete
    Given I have created a task with title "Review code" with id 1
    When I send a PUT request to "/api/tasks/1/complete"
    Then the response status should be 200
    And the response body should contain:
      | field     | value       |
      | id        | 1           |
      | title     | Review code |
      | completed | true        |

  @positive
  Scenario: Delete an existing task
    Given I have created a task with title "Delete me" with id 1
    When I send a DELETE request to "/api/tasks/1"
    Then the response status should be 200
    And the response body should contain:
      | field   | value |
      | message | ok    |
    And the task with id 1 should not exist

  @positive
  Scenario: Task IDs are deterministic and monotonic
    Given I have created a task with title "Task A" with id 1
    When I delete the task with id 1
    And I create a new task with title "Task B"
    Then the new task should have id 2
    And the id should not be reused

  @negative
  Scenario: Create task without title
    When I send a POST request to "/api/tasks" with body:
      """
      {}
      """
    Then the response status should be 400
    And the response body should contain:
      | field | value               |
      | error | title is required   |

  @negative
  Scenario: Create task with empty title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": ""
      }
      """
    Then the response status should be 400
    And the response body should contain error "title is required"

  @negative
  Scenario: Create task with whitespace-only title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "   "
      }
      """
    Then the response status should be 400
    And the response body should contain error "title is required"

  @negative
  Scenario: Mark non-existing task as complete
    When I send a PUT request to "/api/tasks/999/complete"
    Then the response status should be 404
    And the response body should contain error "task not found"

  @negative
  Scenario: Delete non-existing task
    When I send a DELETE request to "/api/tasks/999"
    Then the response status should be 404
    And the response body should contain error "task not found"

  @negative @boundary
  Scenario: Complete task with malformed ID (string)
    When I send a PUT request to "/api/tasks/abc/complete"
    Then the response status should be 404
    And the response body should contain error "task not found"

  @negative @boundary
  Scenario: Delete task with malformed ID (negative)
    When I send a DELETE request to "/api/tasks/-1"
    Then the response status should be 404
    And the response body should contain error "task not found"

  @negative @boundary
  Scenario: Delete task with malformed ID (zero)
    When I send a DELETE request to "/api/tasks/0"
    Then the response status should be 404
    And the response body should contain error "task not found"

  @edge
  Scenario: Create task with very long title
    When I send a POST request to "/api/tasks" with a title of 1000 characters
    Then the response status should be 201
    And the task should be created successfully

  @edge
  Scenario: Create task with special characters in title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "Task with <>&\"' special chars"
      }
      """
    Then the response status should be 201
    And the task title should be "Task with <>&\"' special chars"
