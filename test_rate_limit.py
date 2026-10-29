
import requests
import time
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def get_data_with_retry(url, max_retries=3, wait_seconds=5):
    """GET with retry handling for Rate Limit 429"""
    for attempt in range(max_retries):
        try:
            logger.info(f"Attempt {attempt+1}/{max_retries} - GET {url}")
            response = requests.get(url, timeout=10)

            if response.status_code == 429:
                logger.warning(f"Rate limit reached (429). Waiting {wait_seconds}s...")
                time.sleep(wait_seconds)
                continue  # Try again
            else:
                # For any other status (200, 404, 500), return response
                return response

        except requests.exceptions.RequestException as e:
            logger.error(f"Request failed: {e}")
            time.sleep(wait_seconds)

    logger.error("Maximum retries reached")
    return None

# Usage
response = get_data_with_retry("https://reqres.in/api/users?page=2")

def test_rate_limit():
    if response:
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    else:
        print("Failed to get data after retries")
