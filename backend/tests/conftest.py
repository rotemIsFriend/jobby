# tests/conftest.py

import pytest
import pytest_asyncio
import asyncio
import os
import sys
from pathlib import Path
from httpx import AsyncClient
from fastapi.testclient import TestClient
from motor.motor_asyncio import AsyncIOMotorClient

# Add the app directory to Python path
app_dir = Path(__file__).parent.parent / "app"
sys.path.insert(0, str(app_dir))

from app.main import app

# Test database configuration
TEST_DB_NAME = "jobby_test_db"
TEST_MONGO_URI = f"mongodb://localhost:27017/{TEST_DB_NAME}"

# Set environment variables immediately
os.environ.update({
    "SECRET_KEY": "test-secret-key-for-testing-only-min-32-chars",
    "MONGO_URI": TEST_MONGO_URI,
    "ACCESS_TOKEN_EXPIRE_MINUTES": "30",
    "ALGORITHM": "HS256",
    "OPENAI_API_KEY": "sk-test-openai-key-for-testing",
    "LLM_SERVICE_URL": "http://test-llm:8001/interview"
})

# Global connections for reuse
_mongo_client = None
_test_db = None

def get_mongo_client():
    """Get or create MongoDB client."""
    global _mongo_client
    if _mongo_client is None:
        _mongo_client = AsyncIOMotorClient(TEST_MONGO_URI)
    return _mongo_client

def get_test_db():
    """Get or create test database."""
    global _test_db
    if _test_db is None:
        _test_db = get_mongo_client()[TEST_DB_NAME]
    return _test_db

@pytest.fixture
def client():
    """Sync HTTP client."""
    with TestClient(app) as test_client:
        yield test_client

@pytest_asyncio.fixture
async def async_client():
    """Async HTTP client."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client

@pytest_asyncio.fixture
async def test_db():
    """Test database fixture."""
    database = get_test_db()

    try:
        await database.users.delete_many({})
        await database.jobs.delete_many({})
        await database.import_logs.delete_many({})
    except Exception:
        pass

    yield database

    try:
        await database.users.delete_many({})
        await database.jobs.delete_many({})
        await database.import_logs.delete_many({})
    except Exception:
        pass

@pytest.fixture
def event_loop():
    """Event loop for async operations."""
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    yield loop
    loop.close()

# Import fixtures from other modules
from tests.fixtures.user_fixtures import get_test_user_create_data, get_test_user_login_data
from tests.fixtures.job_fixtures import get_test_job_data
