# tests/api/test_users_api.py
import pytest
from tests.helpers.test_database import insert_test_user
from tests.helpers.auth_helpers import create_test_token


class TestUsersAPI:
    """Test cases for Users API endpoints"""

    @pytest.mark.asyncio
    async def test_get_profile_success(self, async_client, test_db):
        """Test successful profile retrieval"""
        user_data = {
            "full_name": "Test User",
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": "hashed_password",
            "favorite_jobs": ["507f1f77bcf86cd799439011"],
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        auth_data = create_test_token(user_id)
        headers = auth_data["headers"]
        
        response = await async_client.get("/users/profile", headers=headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        
        profile = data["data"]
        assert profile["email"] == "test@example.com"
        assert profile["username"] == "testuser"
        assert profile["full_name"] == "Test User"
        assert profile["stats"]["saved_jobs_count"] == 1

    @pytest.mark.asyncio
    async def test_get_profile_no_auth(self, async_client):
        """Test profile retrieval without authentication"""
        response = await async_client.get("/users/profile")
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_get_profile_user_not_found(self, async_client):
        """Test profile retrieval when user doesn't exist"""
        auth_data = create_test_token("507f1f77bcf86cd799439999")
        headers = auth_data["headers"]
        
        response = await async_client.get("/users/profile", headers=headers)
        assert response.status_code == 404

    @pytest.mark.asyncio
    async def test_update_profile_success(self, async_client, test_db):
        """Test successful profile update"""
        user_data = {
            "full_name": "Old Name",
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        auth_data = create_test_token(user_id)
        headers = auth_data["headers"]
        
        update_data = {"full_name": "New Full Name"}
        response = await async_client.patch("/users/profile", json=update_data, headers=headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"]["updated_fields"] == ["full_name"]
        assert data["data"]["profile"]["full_name"] == "New Full Name"

    @pytest.mark.asyncio
    async def test_update_profile_multiple_fields(self, async_client, test_db):
        """Test updating multiple fields"""
        user_data = {
            "full_name": "Old Name",
            "username": "olduser",
            "email": "old@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        auth_data = create_test_token(user_id)
        headers = auth_data["headers"]
        
        update_data = {
            "full_name": "New Name",
            "username": "newuser"
        }
        response = await async_client.patch("/users/profile", json=update_data, headers=headers)
        
        assert response.status_code == 200
        data = response.json()
        assert set(data["data"]["updated_fields"]) == {"full_name", "username"}

    @pytest.mark.asyncio
    async def test_update_profile_duplicate_email(self, async_client, test_db):
        """Test updating to duplicate email"""
        # Create first user
        user1_data = {
            "username": "user1",
            "email": "user1@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        await insert_test_user(test_db, user1_data)
        
        # Create second user
        user2_data = {
            "username": "user2",
            "email": "user2@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user2_id = await insert_test_user(test_db, user2_data)
        
        auth_data = create_test_token(user2_id)
        headers = auth_data["headers"]
        
        # Try to update to existing email
        update_data = {"email": "user1@example.com"}
        response = await async_client.patch("/users/profile", json=update_data, headers=headers)
        
        assert response.status_code == 400
        data = response.json()
        assert "email already exists" in data["message"].lower()

    @pytest.mark.asyncio
    async def test_update_profile_invalid_email(self, async_client, test_db):
        """Test updating with invalid email"""
        user_data = {
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        auth_data = create_test_token(user_id)
        headers = auth_data["headers"]
        
        update_data = {"email": "invalid-email"}
        response = await async_client.patch("/users/profile", json=update_data, headers=headers)
        
        assert response.status_code == 422

    @pytest.mark.asyncio
    async def test_update_profile_empty_payload(self, async_client, test_db):
        """Test updating with empty payload"""
        user_data = {
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        auth_data = create_test_token(user_id)
        headers = auth_data["headers"]
        
        response = await async_client.patch("/users/profile", json={}, headers=headers)
        assert response.status_code == 400

    @pytest.mark.asyncio
    async def test_update_profile_no_auth(self, async_client):
        """Test updating without authentication"""
        update_data = {"full_name": "New Name"}
        response = await async_client.patch("/users/profile", json=update_data)
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_delete_profile_success(self, async_client, test_db):
        """Test successful profile deletion"""
        user_data = {
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        auth_data = create_test_token(user_id)
        headers = auth_data["headers"]
        
        response = await async_client.delete("/users/profile", headers=headers)
        assert response.status_code == 204
        
        # Verify user was deleted
        from bson import ObjectId
        user = await test_db.users.find_one({"_id": ObjectId(user_id)})
        assert user is None

    @pytest.mark.asyncio
    async def test_delete_profile_no_auth(self, async_client):
        """Test deleting without authentication"""
        response = await async_client.delete("/users/profile")
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_delete_profile_user_not_found(self, async_client):
        """Test deleting non-existent user"""
        auth_data = create_test_token("507f1f77bcf86cd799439999")
        headers = auth_data["headers"]
        
        response = await async_client.delete("/users/profile", headers=headers)
        assert response.status_code == 404

    @pytest.mark.asyncio
    async def test_profile_update_flow(self, async_client, test_db):
        """Test complete get -> update -> get flow"""
        user_data = {
            "full_name": "Original Name",
            "username": "originaluser",
            "email": "original@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        
        auth_data = create_test_token(user_id)
        headers = auth_data["headers"]
        
        # Get original profile
        response = await async_client.get("/users/profile", headers=headers)
        assert response.status_code == 200
        assert response.json()["data"]["full_name"] == "Original Name"
        
        # Update profile
        update_data = {"full_name": "Updated Name"}
        response = await async_client.patch("/users/profile", json=update_data, headers=headers)
        assert response.status_code == 200
        
        # Get updated profile
        response = await async_client.get("/users/profile", headers=headers)
        assert response.status_code == 200
        assert response.json()["data"]["full_name"] == "Updated Name"