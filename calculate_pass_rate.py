import logging
import pytest

def calculate_pass_rate(test_results):
    """
    Calculate pass rate percentage from list of boolean test results
    True = Pass, False = Fail
    """
    if not test_results:  # Handle empty list edge case
        print("Pass Rate: 0.00% - No tests executed")
        return 0.0

    total_tests = len(test_results)
    passed_tests = sum(test_results)  # True = 1, False = 0 in Python
    pass_rate = (passed_tests / total_tests) * 100

    print(f"Total Tests: {total_tests}")
    print(f"Passed: {passed_tests}")
    print(f"Failed: {total_tests - passed_tests}")
    print(f"Pass Rate: {pass_rate:.2f}%")

    return pass_rate


# Example Usage - for Online Bookstore framework
if __name__ == "__main__":
    results = [True, True, False, True, False, True]  # 4 pass, 2 fail
    calculate_pass_rate(results)


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_pass_rate_logging():
    results = [True, False, True]
    rate = calculate_pass_rate(results)
    logger.info(f"Current build pass rate is {rate:.2f}%")
    assert rate >= 50  # Example quality gate