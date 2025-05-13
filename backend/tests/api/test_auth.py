import pytest
from fastapi import HTTPException
from httpx import AsyncClient, ASGITransport
from mongomock_motor import AsyncMongoMockClient
from app.core import exceptions
from app.main import app
from app.db.user_handler import UserHandler

@pytest.fixture(scope="class")
def anyio_backend():
    return "asyncio"

@pytest.fixture(scope="class")
async def mock_db():
    client = AsyncMongoMockClient()
    db = client.test_db
    yield db

@pytest.fixture(scope="class")
async def users_handler(mock_db):
    return UserHandler(mock_db)

@pytest.fixture(scope="function", autouse=True)
async def clear_users(mock_db):
    await mock_db["users"].delete_many({})

@pytest.mark.anyio
class TestAuth:
    async def test_register_user(self, users_handler, mock_db):
        payload = {
            "email": "test@example.com",
            "password": "Secure123",
            "username": "testuser"
        }

        await users_handler.create_user(payload)

        user = await mock_db["users"].find_one({"email": payload["email"]})
        assert user is not None
        assert user["username"] == payload["username"]


    async def test_register_existing_user(self, users_handler):
        payload = {
            "email": "test2@example.com",
            "password": "Secure123",
            "username": "testuser"
        }

        await users_handler.create_user(payload)

        with pytest.raises(HTTPException) as exc_info:
            await users_handler.create_user(payload)

        assert exc_info.value.status_code == 409
        assert exc_info.value.detail == "This email is already associated with another account."

    async def test_login_user(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            payload = {
                "email": "test3@example.com",
                "password": "Secure123",
                "username": "testuser"
            }

            await client.post("/register", json=payload)

            response = await client.post("/login", json={
                "email": "test3@example.com",
                "password": "Secure123"
            })

            assert response.status_code == 200
            json_data = response.json()
            assert "data" in json_data
            assert "access_token" in json_data["data"]
            assert json_data["data"]["token_type"] == "bearer"

    async def test_login_wrong_password(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            payload = {
                "email": "test4@example.com",
                "password": "Secure123",
                "username": "testuser"
            }

            await client.post("/register", json=payload)

            response = await client.post("/login", json={
                "email": "test4@example.com",
                "password": "WrongPassword"
            })

            assert response.status_code == 401
            assert response.json()["detail"] == "Invalid email or password."


    async def test_login_nonexistent_email(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post("/login", json={
                "email": "nonexist@example.com",
                "password": "Whatever123"
            })

            assert response.status_code == 401
            json_data = response.json()
            assert "detail" in json_data
            assert json_data["detail"] == "Invalid email or password."

    async def test_login_missing_password(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post("/login", json={
                "email": "test@example.com"
            })
            assert response.status_code == 422

    async def test_login_missing_email(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post("/login", json={
                "password": "whatever"
            })
            assert response.status_code == 422
