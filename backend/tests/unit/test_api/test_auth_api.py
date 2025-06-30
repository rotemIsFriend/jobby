# tests/api/test_auth_api.py
import pytest
from httpx import AsyncClient

from tests.helpers.test_database import insert_test_user
from tests.fixtures.user_fixtures import get_test_user_create_data, get_test_user_login_data


class TestAuthAPI:
    """Test cases for Auth API endpoints"""

    @pytest.mark.asyncio
    async def test_register_success(self, async_client, test_db):
        """Test successful user registration"""
        user_data = get_test_user_create_data()
        
        response = await async_client.post("/auth/register", json=user_data)
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["message"] == "User registered successfully"
        assert "access_token" in data["data"]
        assert data["data"]["token_type"] == "bearer"
        
        # Verify user was created in database
        user = await test_db.users.find_one({"email": user_data["email"]})
        assert user is not None
        assert user["username"] == user_data["username"]
        assert user["email"] == user_data["email"]

    @pytest.mark.asyncio
    async def test_register_duplicate_email(self, async_client, test_db):
        """Test registration with duplicate email"""
        # Create user first
        existing_user_data = {
            "full_name": "Existing User",
            "username": "existinguser",
            "email": "test@example.com",
            "hashed_password": "hashed_password",
            "favorite_jobs": [],
            "is_active": True
        }
        await insert_test_user(test_db, existing_user_data)
        
        # Try to register with same email
        user_data = get_test_user_create_data()
        user_data["email"] = "test@example.com"
        user_data["username"] = "differentuser"
        
        response = await async_client.post("/auth/register", json=user_data)
        
        assert response.status_code == 400
        data = response.json()
        assert data["success"] is False
        assert "email already exists" in data["message"].lower()

    @pytest.mark.asyncio
    async def test_register_invalid_email(self, async_client):
        """Test registration with invalid email format"""
        user_data = get_test_user_create_data()
        user_data["email"] = "invalid-email-format"
        
        response = await async_client.post("/auth/register", json=user_data)
        
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    @pytest.mark.asyncio
    async def test_register_short_password(self, async_client):
        """Test registration with password too short"""
        user_data = get_test_user_create_data()
        user_data["password"] = "12345"  # Only 5 characters
        
        response = await async_client.post("/auth/register", json=user_data)
        
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    @pytest.mark.asyncio
    async def test_login_success(self, async_client, test_db):
        """Test successful user login"""
        # Create user first
        from app.services.auth_service import AuthService
        user_data = {
            "full_name": "Test User",
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": AuthService.hash_password("password123"),
            "favorite_jobs": [],
            "is_active": True
        }
        await insert_test_user(test_db, user_data)
        
        # Login
        login_data = get_test_user_login_data()
        response = await async_client.post("/auth/login", json=login_data)
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["message"] == "Login successful"
        assert "access_token" in data["data"]
        assert data["data"]["token_type"] == "bearer"

    @pytest.mark.asyncio
    async def test_login_wrong_password(self, async_client, test_db):
        """Test login with wrong password"""
        # Create user first
        from app.services.auth_service import AuthService
        user_data = {
            "full_name": "Test User",
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": AuthService.hash_password("password123"),
            "favorite_jobs": [],
            "is_active": True
        }
        await insert_test_user(test_db, user_data)
        
        # Login with wrong password
        login_data = {
            "email": "test@example.com",
            "password": "wrongpassword"
        }
        
        response = await async_client.post("/auth/login", json=login_data)
        
        assert response.status_code == 401
        data = response.json()
        assert data["success"] is False
        assert "invalid credentials" in data["message"].lower()

    @pytest.mark.asyncio
    async def test_login_nonexistent_user(self, async_client):
        """Test login with non-existent email"""
        login_data = {
            "email": "nonexistent@example.com",
            "password": "password123"
        }
        
        response = await async_client.post("/auth/login", json=login_data)
        
        assert response.status_code == 401
        data = response.json()
        assert data["success"] is False
        assert "invalid credentials" in data["message"].lower()

    @pytest.mark.asyncio
    async def test_login_invalid_email_format(self, async_client):
        """Test login with invalid email format"""
        login_data = {
            "email": "invalid-email",
            "password": "password123"
        }
        
        response = await async_client.post("/auth/login", json=login_data)
        
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    @pytest.mark.asyncio
    async def test_login_missing_fields(self, async_client):
        """Test login with missing required fields"""
        # Missing password
        response = await async_client.post("/auth/login", json={"email": "test@example.com"})
        assert response.status_code == 422
        
        # Missing email
        response = await async_client.post("/auth/login", json={"password": "password123"})
        assert response.status_code == 422

    @pytest.mark.asyncio
    async def test_login_token_can_be_decoded(self, async_client, test_db):
        """Test that returned token can be properly decoded"""
        # Create user first
        from app.services.auth_service import AuthService
        user_data = {
            "full_name": "Test User",
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": AuthService.hash_password("password123"),
            "favorite_jobs": [],
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        # Login
        login_data = get_test_user_login_data()
        response = await async_client.post("/auth/login", json=login_data)
        
        assert response.status_code == 200
        token = response.json()["data"]["access_token"]
        
        # Verify token can be decoded and contains correct user ID
        from app.services.token_handler import TokenHandler
        payload = TokenHandler.decode_access_token(token)
        assert payload is not None
        assert payload["sub"] == user_id

    @pytest.mark.asyncio
    async def test_register_then_login_flow(self, async_client, test_db):
        """Test complete register -> login flow"""
        user_data = get_test_user_create_data()
        
        # Step 1: Register
        register_response = await async_client.post("/auth/register", json=user_data)
        assert register_response.status_code == 200
        
        register_token = register_response.json()["data"]["access_token"]
        
        # Step 2: Login with same credentials
        login_data = {
            "email": user_data["email"],
            "password": user_data["password"]
        }
        login_response = await async_client.post("/auth/login", json=login_data)
        assert login_response.status_code == 200
        
        login_token = login_response.json()["data"]["access_token"]
        
        # Both tokens should be valid but different
        assert register_token != login_token
        
        from app.services.token_handler import TokenHandler
        register_payload = TokenHandler.decode_access_token(register_token)
        login_payload = TokenHandler.decode_access_token(login_token)
        
        assert register_payload is not None
        assert login_payload is not None
        assert register_payload["sub"] == login_payload["sub"]  # Same user ID

    @pytest.mark.asyncio
    async def test_multiple_user_registrations(self, async_client, test_db):
        """Test registering multiple users with different credentials"""
        users_data = [
            {
                "full_name": "User One",
                "username": "userone",
                "email": "user1@example.com",
                "password": "password123"
            },
            {
                "full_name": "User Two",
                "username": "usertwo",
                "email": "user2@example.com",
                "password": "password456"
            }
        ]
        
        tokens = []
        
        # Register all users
        for user_data in users_data:
            response = await async_client.post("/auth/register", json=user_data)
            assert response.status_code == 200
            
            token = response.json()["data"]["access_token"]
            tokens.append(token)
        
        # All tokens should be different
        assert len(set(tokens)) == len(tokens)
        
        # All users should be able to login
        for user_data in users_data:
            login_data = {
                "email": user_data["email"],
                "password": user_data["password"]
            }
            response = await async_client.post("/auth/login", json=login_data)
            assert response.status_code == 200