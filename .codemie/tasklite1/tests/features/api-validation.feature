@EPMCDMETST-75202 @api @security @validation @negative
Feature: TaskLite API - Input Validation & Security
  As a TaskLite API consumer
  I want the API to validate inputs and prevent security vulnerabilities
  So that the system is secure and reliable

  Background:
    Given the TaskLite API is running
    And the task store is empty

  @security
  Scenario: Prevent SQL injection in title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "'; DROP TABLE tasks; --"
      }
      """
    Then the response status should be 201
    And the task should be created with the exact title
    And no SQL injection should occur

  @security
  Scenario: Prevent XSS in title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "<script>alert('XSS')</script>"
      }
      """
    Then the response status should be 201
    And the task title should contain the raw script text
    And the script should not be executed

  @validation
  Scenario: Reject task creation with null title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": null
      }
      """
    Then the response status should be 400
    And the response body should contain error "title is required"

  @validation
  Scenario: Reject task creation with numeric title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": 12345
      }
      """
    Then the response status should be 400
    And the response body should contain error "title is required"

  @validation
  Scenario: Reject task creation with boolean title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": true
      }
      """
    Then the response status should be 400
    And the response body should contain error "title is required"

  @validation
  Scenario: Reject task creation with array title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": ["task", "title"]
      }
      """
    Then the response status should be 400
    And the response body should contain error "title is required"

  @validation
  Scenario: Reject task creation with object title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": {"name": "task"}
      }
      """
    Then the response status should be 400
    And the response body should contain error "title is required"

  @validation @boundary
  Scenario: Accept task with title containing only Unicode characters
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "任务 📝 Задача"
      }
      """
    Then the response status should be 201
    And the task should be created successfully

  @validation
  Scenario: Trim whitespace from title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "  Task with spaces  "
      }
      """
    Then the response status should be 201
    And the task title should be "Task with spaces"
    And leading and trailing whitespace should be removed

  @validation
  Scenario Outline: Validate malformed task IDs
    Given I have created a task with title "Test task" with id 1
    When I send a <method> request to "/api/tasks/<id>/<action>"
    Then the response status should be 404
    And the response body should contain error "task not found"

    Examples:
      | method | id       | action   |
      | PUT    | abc      | complete |
      | PUT    | -5       | complete |
      | PUT    | 0        | complete |
      | PUT    | 1.5      | complete |
      | DELETE | xyz      |          |
      | DELETE | -10      |          |
      | DELETE | 0        |          |

  @error-handling
  Scenario: Handle malformed JSON in request body
    When I send a POST request to "/api/tasks" with malformed JSON:
      """
      {title: "Missing quotes"}
      """
    Then the response status should be 400

  @error-handling
  Scenario: Handle missing Content-Type header
    When I send a POST request to "/api/tasks" without Content-Type header
    Then the response status should be 400 or 201
    And the API should handle the request gracefully

  @validation
  Scenario: Accept task with newline characters in title
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "Line 1\nLine 2\nLine 3"
      }
      """
    Then the response status should be 201
    And the task title should preserve newline characters

  @security
  Scenario: Verify no string interpolation in SQL (code review check)
    Then the server code should not contain string-interpolated SQL
    And all database operations should use parameterized queries or safe methods

  @validation
  Scenario: Reject requests with extra unexpected fields
    When I send a POST request to "/api/tasks" with body:
      """
      {
        "title": "Valid task",
        "malicious": "SELECT * FROM users",
        "injection": true
      }
      """
    Then the response status should be 201
    And only the "title" field should be processed
    And extra fields should be ignored safely
