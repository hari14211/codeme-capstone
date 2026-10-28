import unittest
import logging
import concurrent.futures
import time
import functools
from typing import List

# --- 1. SETUP LOGGING ---
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("test_results.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


# --- 2. RETRY DECORATOR for flaky tests ---
def retry(max_retries=3):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, max_retries + 1):
                try:
                    return func(*args, **kwargs)
                except AssertionError as e:
                    if attempt == max_retries:
                        logger.error(f"{func.__name__} FAILED after {max_retries} attempts")
                        raise
                    logger.warning(f"{func.__name__} failed, retry {attempt}/{max_retries} - {e}")
                    time.sleep(1)

        return wrapper

    return decorator


# --- 3. SAMPLE TESTS ---
class SampleTests(unittest.TestCase):

    @retry(max_retries=2)
    def test_login(self):
        logger.info("Running test_login")
        self.assertEqual("admin", "admin")

    def test_dashboard(self):
        logger.info("Running test_dashboard")
        self.assertTrue(True)

    def test_api_slow(self):
        logger.info("Running test_api_slow")
        time.sleep(1)
        self.assertTrue(True)


# --- 4. CUSTOM TEST RUNNER ---
class CustomTestRunner:
    def __init__(self, tag_filter=None, parallel=False, max_workers=4, retries=1):
        """
        tag_filter: str - run only tests containing this string e.g. "login"
        parallel: bool - run tests in parallel
        max_workers: int - number of threads for parallel
        """
        self.tag_filter = tag_filter
        self.parallel = parallel
        self.max_workers = max_workers
        self.retries = retries

    def _discover_tests(self) -> List[unittest.TestCase]:
        loader = unittest.TestLoader()
        suite = loader.loadTestsFromTestCase(SampleTests)
        all_tests = []
        for test in suite:
            all_tests.append(test)

        # Dynamic Selection based on tag
        if self.tag_filter:
            filtered = [t for t in all_tests if self.tag_filter in str(t)]
            logger.info(f"Filtering tests with tag '{self.tag_filter}': {len(filtered)} found")
            return filtered
        return all_tests

    def _run_single_test(self, test):
        # Custom runner with logging
        result = unittest.TestResult()
        test.run(result)
        if result.wasSuccessful():
            logger.info(f"PASSED: {test}")
        else:
            logger.error(f"FAILED: {test} - {result.failures}")
        return result

    def run(self):
        tests = self._discover_tests()
        logger.info(f"Starting run of {len(tests)} tests. Parallel={self.parallel}")

        results = []
        start_time = time.time()

        if self.parallel:
            # Parallel Execution
            with concurrent.futures.ThreadPoolExecutor(max_workers=self.max_workers) as executor:
                future_to_test = {executor.submit(self._run_single_test, test): test for test in tests}
                for future in concurrent.futures.as_completed(future_to_test):
                    results.append(future.result())
        else:
            # Sequential Execution
            for test in tests:
                results.append(self._run_single_test(test))

        elapsed = time.time() - start_time
        passed = sum(1 for r in results if r.wasSuccessful())
        logger.info(f"--- TEST SUMMARY: {passed}/{len(results)} passed in {elapsed:.2f}s ---")
        return results


# --- 5. HOW TO USE ---
if __name__ == "__main__":
    # Example 1: Run all tests sequentially
    # runner = CustomTestRunner()

    # Example 2: Run only login tests in parallel with logging + retry
    runner = CustomTestRunner(tag_filter="login", parallel=True, max_workers=3)
    runner.run()

    # Example 3: Run all tests in parallel
    # runner = CustomTestRunner(parallel=True, max_workers=4)
    # runner.run()