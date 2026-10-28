import pytest


# Dummy classes to simulate DB and Logs
class Database:
    def connect(self):
        print("Database connected")
        return self

    def disconnect(self):
        print("Database disconnected")

    def query(self):
        return "data"


class Logger:
    def clear_logs(self):
        print("Logs cleared")


# --- MAIN ANSWER ---
@pytest.fixture
def db_resource(request):
    """
    Fixture that sets up database and logger,
    and uses finalizer to clean up multiple resources
    """
    # SETUP
    db = Database().connect()
    logger = Logger()

    # Define finalizer function - This does complex cleanup
    def finalizer():
        print("\n--- Running Finalizer Cleanup ---")
        # 1. Disconnect from database
        db.disconnect()
        # 2. Clear logs
        logger.clear_logs()
        print("Cleanup done: DB disconnected + Logs cleared")

    # Register finalizer - This is the key part
    request.addfinalizer(finalizer)

    # Return resources to test
    return {"db": db, "logger": logger}


# Test using the fixture
def test_database_query(db_resource):
    data = db_resource["db"].query()
    assert data == "data"
    print("Test executed")


# ADVANCED VERSION - 2 finalizers (shows complex use-case)
@pytest.fixture
def complex_resource(request):
    db = Database().connect()
    logs = []

    def disconnect_db():
        db.disconnect()

    def clear_logs():
        logs.clear()
        print("Logs list cleared")

    # You can add multiple finalizers - they run in LIFO order
    request.addfinalizer(clear_logs)
    request.addfinalizer(disconnect_db)

    return db