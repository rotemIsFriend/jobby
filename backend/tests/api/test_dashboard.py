import pytest
from httpx import AsyncClient, ASGITransport
from fastapi import status
from app.main import app
from app.services.token_handler import TokenHandler
from bson import ObjectId
from mongomock_motor import AsyncMongoMockClient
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
class TestDashboard:

    async def test_dashboard_success(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            payload = {
                "email": "dashboard@example.com",
                "password": "Secure123",
                "username": "dashboardUser"
            }

            register_response = await client.post("/register", json=payload)
            assert register_response.status_code == 200
            user_id = register_response.json()["data"]["id"]

            login_response = await client.post("/login", json={
                "email": payload["email"],
                "password": payload["password"]
            })
            assert login_response.status_code == 200
            token = login_response.json()["data"]["access_token"]

            headers = {"Authorization": f"Bearer {token}"}
            dashboard_response = await client.get("/dashboard", headers=headers)

            print("Dashboard response text:", dashboard_response.text)  # ← שורת דיבאג

            assert dashboard_response.status_code == 200
            json_data = dashboard_response.json()
            assert "data" in json_data
            assert "total_jobs_available" in json_data["data"]
            assert "saved_jobs_count" in json_data["data"]
            assert "recent_jobs" in json_data["data"]
            assert "recommended_jobs" in json_data["data"]


    async def test_dashboard_missing_auth(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get("/dashboard")
            assert response.status_code == 401
            assert "detail" in response.json()

    async def test_dashboard_user_not_found(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            non_existing_user_id = str(ObjectId())
            token = TokenHandler.create_access_token({"sub": non_existing_user_id})
            headers = {"Authorization": f"Bearer {token}"}
            response = await client.get("/dashboard", headers=headers)

            assert response.status_code == 404
            assert response.json()["detail"] == "User not found."
