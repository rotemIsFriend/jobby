# tests/api/test_jobs_api.py
import pytest
from httpx import AsyncClient

from tests.helpers.test_database import insert_test_user, insert_test_job
from tests.helpers.auth_helpers import create_test_token


class TestJobsEndpoints:
    """Test cases for Jobs API endpoints"""

    @pytest.mark.asyncio
    async def test_get_all_jobs_success(self, async_client: AsyncClient, test_db):
        """Test GET /jobs - successful job listing"""
        # Create user and auth
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create test jobs
        job1 = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "technologies": ["Python", "Django"]
        })
        job2 = await insert_test_job(test_db, {
            "title": "React Developer", 
            "company_name": "WebCorp",
            "location": "New York",
            "technologies": ["React", "JavaScript"]
        })
        
        response = await async_client.get("/jobs", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert len(data["data"]) == 2
        assert data["data"][0]["title"] in ["Python Developer", "React Developer"]

    @pytest.mark.asyncio
    async def test_get_all_jobs_pagination(self, async_client: AsyncClient, test_db):
        """Test GET /jobs with pagination"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create 5 jobs
        for i in range(5):
            await insert_test_job(test_db, {
                "title": f"Job {i}",
                "company_name": f"Company {i}",
                "location": "Remote",
                "technologies": ["Python"]
            })
        
        # Test with limit
        response = await async_client.get("/jobs?limit=3", headers=auth_data["headers"])
        assert response.status_code == 200
        assert len(response.json()["data"]) == 3
        
        # Test with skip
        response = await async_client.get("/jobs?skip=2&limit=2", headers=auth_data["headers"])
        assert response.status_code == 200
        assert len(response.json()["data"]) == 2

    @pytest.mark.asyncio
    async def test_get_all_jobs_no_auth(self, async_client: AsyncClient):
        """Test GET /jobs without authentication"""
        response = await async_client.get("/jobs")
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_filter_jobs_by_location(self, async_client: AsyncClient, test_db):
        """Test GET /jobs/filter by location"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create jobs with different locations
        await insert_test_job(test_db, {
            "title": "Remote Job",
            "company_name": "RemoteCorp",
            "location": "Remote",
            "technologies": ["Python"]
        })
        await insert_test_job(test_db, {
            "title": "NYC Job",
            "company_name": "NYCCorp", 
            "location": "New York",
            "technologies": ["JavaScript"]
        })
        
        response = await async_client.get("/jobs/filter?location=Remote", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert len(data["data"]) == 1
        assert data["data"][0]["location"] == "Remote"

    @pytest.mark.asyncio
    async def test_filter_jobs_by_technologies(self, async_client: AsyncClient, test_db):
        """Test GET /jobs/filter by technologies"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        await insert_test_job(test_db, {
            "title": "Python Job",
            "company_name": "PyCorp",
            "location": "Remote",
            "technologies": ["Python", "Django"]
        })
        await insert_test_job(test_db, {
            "title": "JS Job",
            "company_name": "JSCorp",
            "location": "Remote", 
            "technologies": ["JavaScript", "React"]
        })
        
        response = await async_client.get("/jobs/filter?technologies=Python", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert len(data["data"]) == 1
        assert "Python" in data["data"][0]["technologies"]

    @pytest.mark.asyncio
    async def test_get_job_by_id_success(self, async_client: AsyncClient, test_db):
        """Test GET /jobs/{job_id} - successful job retrieval"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Senior Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "description": "Great job opportunity",
            "technologies": ["Python", "FastAPI"]
        })
        
        response = await async_client.get(f"/jobs/{job_id}", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"]["title"] == "Senior Developer"
        assert data["data"]["company_name"] == "TechCorp"

    @pytest.mark.asyncio
    async def test_get_job_by_id_not_found(self, async_client: AsyncClient, test_db):
        """Test GET /jobs/{job_id} - job not found"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Use non-existent job ID
        fake_job_id = "507f1f77bcf86cd799439999"
        
        response = await async_client.get(f"/jobs/{fake_job_id}", headers=auth_data["headers"])
        
        assert response.status_code == 404
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_get_job_by_id_invalid_id(self, async_client: AsyncClient, test_db):
        """Test GET /jobs/{job_id} - invalid ID format"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        response = await async_client.get("/jobs/invalid_id", headers=auth_data["headers"])
        
        assert response.status_code == 400
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_filter_jobs_multiple_criteria(self, async_client: AsyncClient, test_db):
        """Test filtering jobs with multiple criteria"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create job that matches multiple criteria
        await insert_test_job(test_db, {
            "title": "Senior Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "experience_level": "Senior",
            "technologies": ["Python", "Django"]
        })
        
        # Create job that doesn't match
        await insert_test_job(test_db, {
            "title": "Junior JS Developer",
            "company_name": "WebCorp",
            "location": "New York",
            "experience_level": "Junior", 
            "technologies": ["JavaScript"]
        })
        
        response = await async_client.get(
            "/jobs/filter?location=Remote&experience_level=Senior&technologies=Python",
            headers=auth_data["headers"]
        )
        
        assert response.status_code == 200
        data = response.json()
        assert len(data["data"]) == 1
        assert data["data"][0]["experience_level"] == "Senior"

    @pytest.mark.asyncio
    async def test_jobs_empty_results(self, async_client: AsyncClient, test_db):
        """Test jobs endpoints with no results"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # No jobs in database
        response = await async_client.get("/jobs", headers=auth_data["headers"])
        assert response.status_code == 200
        assert response.json()["data"] == []
        
        # Filter with no matches
        response = await async_client.get("/jobs/filter?location=Mars", headers=auth_data["headers"])
        assert response.status_code == 200
        assert response.json()["data"] == []