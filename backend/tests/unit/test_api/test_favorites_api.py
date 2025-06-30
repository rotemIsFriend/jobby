# tests/api/test_favorites_api.py
import pytest
from httpx import AsyncClient

from tests.helpers.test_database import insert_test_user, insert_test_job, add_job_to_user_favorites
from tests.helpers.auth_helpers import create_test_token


class TestFavoritesEndpoints:
    """Test cases for Favorites API endpoints"""

    @pytest.mark.asyncio
    async def test_get_favorites_success(self, async_client: AsyncClient, test_db):
        """Test GET /favorites - successful favorites retrieval"""
        # Create user and jobs
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job1_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote"
        })
        job2_id = await insert_test_job(test_db, {
            "title": "React Developer", 
            "company_name": "WebCorp",
            "location": "New York"
        })
        
        # Add jobs to favorites
        await add_job_to_user_favorites(test_db, user_id, job1_id)
        await add_job_to_user_favorites(test_db, user_id, job2_id)
        
        response = await async_client.get("/favorites", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert len(data["data"]) == 2
        assert data["message"] == "Favorite jobs retrieved successfully"

    @pytest.mark.asyncio
    async def test_get_favorites_empty(self, async_client: AsyncClient, test_db):
        """Test GET /favorites with no saved jobs"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        response = await async_client.get("/favorites", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["data"] == []

    @pytest.mark.asyncio
    async def test_get_favorites_pagination(self, async_client: AsyncClient, test_db):
        """Test GET /favorites with pagination"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create and save 5 jobs
        job_ids = []
        for i in range(5):
            job_id = await insert_test_job(test_db, {
                "title": f"Job {i}",
                "company_name": f"Company {i}",
                "location": "Remote"
            })
            job_ids.append(job_id)
            await add_job_to_user_favorites(test_db, user_id, job_id)
        
        # Test with limit
        response = await async_client.get("/favorites?limit=3", headers=auth_data["headers"])
        assert response.status_code == 200
        assert len(response.json()["data"]) == 3
        
        # Test with skip and limit
        response = await async_client.get("/favorites?skip=2&limit=2", headers=auth_data["headers"])
        assert response.status_code == 200
        assert len(response.json()["data"]) == 2

    @pytest.mark.asyncio
    async def test_get_favorites_no_auth(self, async_client: AsyncClient):
        """Test GET /favorites without authentication"""
        response = await async_client.get("/favorites")
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_save_job_to_favorites_success(self, async_client: AsyncClient, test_db):
        """Test POST /favorites/{job_id} - successful job save"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Dream Job",
            "company_name": "DreamCorp", 
            "location": "Remote"
        })
        
        response = await async_client.post(f"/favorites/{job_id}", headers=auth_data["headers"])
        
        assert response.status_code == 201
        data = response.json()
        assert data["success"] is True
        assert data["message"] == "Job added to favorites"
        assert data["data"]["job_id"] == job_id

    @pytest.mark.asyncio
    async def test_save_job_already_saved(self, async_client: AsyncClient, test_db):
        """Test POST /favorites/{job_id} - job already in favorites"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Job",
            "company_name": "Corp",
            "location": "Remote"
        })
        
        # Save job first time
        await add_job_to_user_favorites(test_db, user_id, job_id)
        
        # Try to save again
        response = await async_client.post(f"/favorites/{job_id}", headers=auth_data["headers"])
        
        assert response.status_code == 400
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_save_job_not_found(self, async_client: AsyncClient, test_db):
        """Test POST /favorites/{job_id} - job doesn't exist"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        fake_job_id = "507f1f77bcf86cd799439999"
        
        response = await async_client.post(f"/favorites/{fake_job_id}", headers=auth_data["headers"])
        
        assert response.status_code == 404
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_save_job_invalid_id(self, async_client: AsyncClient, test_db):
        """Test POST /favorites/{job_id} - invalid job ID"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        response = await async_client.post("/favorites/invalid_id", headers=auth_data["headers"])
        
        assert response.status_code == 400
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_remove_saved_job_success(self, async_client: AsyncClient, test_db):
        """Test DELETE /favorites/{job_id} - successful job removal"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Job to Remove",
            "company_name": "Corp",
            "location": "Remote"
        })
        
        # Add to favorites first
        await add_job_to_user_favorites(test_db, user_id, job_id)
        
        response = await async_client.delete(f"/favorites/{job_id}", headers=auth_data["headers"])
        
        assert response.status_code == 204  # No Content

    @pytest.mark.asyncio
    async def test_remove_job_not_saved(self, async_client: AsyncClient, test_db):
        """Test DELETE /favorites/{job_id} - job not in favorites"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Job",
            "company_name": "Corp",
            "location": "Remote"
        })
        
        # Don't add to favorites, try to remove
        response = await async_client.delete(f"/favorites/{job_id}", headers=auth_data["headers"])
        
        assert response.status_code == 404
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_remove_job_invalid_id(self, async_client: AsyncClient, test_db):
        """Test DELETE /favorites/{job_id} - invalid job ID"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        response = await async_client.delete("/favorites/invalid_id", headers=auth_data["headers"])
        
        assert response.status_code == 400
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_favorites_flow_integration(self, async_client: AsyncClient, test_db):
        """Test complete favorites flow: save -> list -> remove -> list"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Test Job",
            "company_name": "TestCorp",
            "location": "Remote"
        })
        
        # Step 1: Save job
        response = await async_client.post(f"/favorites/{job_id}", headers=auth_data["headers"])
        assert response.status_code == 201
        
        # Step 2: List favorites (should have 1)
        response = await async_client.get("/favorites", headers=auth_data["headers"])
        assert response.status_code == 200
        assert len(response.json()["data"]) == 1
        
        # Step 3: Remove job
        response = await async_client.delete(f"/favorites/{job_id}", headers=auth_data["headers"])
        assert response.status_code == 204
        
        # Step 4: List favorites (should be empty)
        response = await async_client.get("/favorites", headers=auth_data["headers"])
        assert response.status_code == 200
        assert len(response.json()["data"]) == 0

    @pytest.mark.asyncio
    async def test_favorites_user_isolation(self, async_client: AsyncClient, test_db):
        """Test that users can only see their own favorites"""
        # Create two users
        user1_id = await insert_test_user(test_db, {"username": "user1", "email": "user1@test.com"})
        user2_id = await insert_test_user(test_db, {"username": "user2", "email": "user2@test.com"})
        
        auth1 = create_test_token(user1_id)
        auth2 = create_test_token(user2_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Shared Job",
            "company_name": "Corp",
            "location": "Remote"
        })
        
        # User 1 saves job
        response = await async_client.post(f"/favorites/{job_id}", headers=auth1["headers"])
        assert response.status_code == 201
        
        # User 1 can see it
        response = await async_client.get("/favorites", headers=auth1["headers"])
        assert len(response.json()["data"]) == 1
        
        # User 2 cannot see it
        response = await async_client.get("/favorites", headers=auth2["headers"])
        assert len(response.json()["data"]) == 0