import logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def calculate_leakage(prod_bugs, qa_bugs):
    total = prod_bugs + qa_bugs
    if total == 0: return 0
    leakage = (prod_bugs / total) * 100
    logger.info(f"QA Bugs: {qa_bugs}, Prod Bugs: {prod_bugs}, Leakage: {leakage:.2f}%")
    if leakage > 5:
        logger.warning("Quality Gate Failed - Leakage >5%")
    return leakage

# In CI/CD Quality Gate
calculate_leakage(prod_bugs=5, qa_bugs=110)