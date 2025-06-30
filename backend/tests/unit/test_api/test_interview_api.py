# tests/api/test_interview_api.py
import pytest
from httpx import AsyncClient
from unittest.mock import patch

from tests.helpers.test_database import insert_test_user, insert_test_job, add_job_to_user_favorites
from tests.helpers.auth_helpers import create_test_token


class TestInterviewEndpoints:
    """Test cases for Interview API endpoints"""

    @pytest.mark.asyncio
    async def test_get_interview_jobs_success(self, async_client: AsyncClient, test_db):
        """Test GET /interview/jobs - get user's saved jobs for interview"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create jobs and save to favorites
        job1_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "technologies": ["Python", "Django"],
            "description": "Great Python opportunity"
        })
        job2_id = await insert_test_job(test_db, {
            "title": "React Developer",
            "company_name": "WebCorp", 
            "location": "New York",
            "technologies": ["React", "JavaScript"],
            "description": "Frontend development role"
        })
        
        await add_job_to_user_favorites(test_db, user_id, job1_id)
        await add_job_to_user_favorites(test_db, user_id, job2_id)
        
        response = await async_client.get("/interview/jobs", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert len(data["data"]) == 2
        
        # Check job data format for interview
        job = data["data"][0]
        assert "id" in job
        assert "title" in job
        assert "company_name" in job
        assert "technologies" in job
        assert "description_preview" in job

    @pytest.mark.asyncio
    async def test_get_interview_jobs_no_saved_jobs(self, async_client: AsyncClient, test_db):
        """Test GET /interview/jobs - user with no saved jobs"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        response = await async_client.get("/interview/jobs", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"] == []
        assert "save some jobs first" in data["message"].lower()

    @pytest.mark.asyncio
    async def test_get_interview_jobs_no_auth(self, async_client: AsyncClient):
        """Test GET /interview/jobs without authentication"""
        response = await async_client.get("/interview/jobs")
        assert response.status_code == 401

    @pytest.mark.asyncio
    @patch('app.services.llm_client.get_llm_response')
    async def test_start_interview_success(self, mock_llm, async_client: AsyncClient, test_db):
        """Test POST /interview/start - successful interview start"""
        mock_llm.return_value = "Hello! I'm excited to help you practice for this Python Developer position at TechCorp. Let's begin with your background."
        
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create job and save to favorites
        job_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "technologies": ["Python", "Django"],
            "description": "We are looking for a Python developer..."
        })
        await add_job_to_user_favorites(test_db, user_id, job_id)
        
        request_data = {
            "job_id": job_id,
            "message": "Hello! I'd like to start practicing for this job interview."
        }
        
        response = await async_client.post("/interview/start", json=request_data, headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        
        interview_data = data["data"]
        assert "welcome_message" in interview_data
        assert "job_context" in interview_data
        assert "timestamp" in interview_data
        assert interview_data["job_context"]["title"] == "Python Developer"

    @pytest.mark.asyncio
    async def test_start_interview_job_not_found(self, async_client: AsyncClient, test_db):
        """Test POST /interview/start - job doesn't exist"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        request_data = {
            "job_id": "507f1f77bcf86cd799439999",  # Non-existent job
            "message": "Hello!"
        }
        
        response = await async_client.post("/interview/start", json=request_data, headers=auth_data["headers"])
        
        assert response.status_code == 404
        data = response.json()
        assert "job not found" in data["detail"].lower()

    @pytest.mark.asyncio
    async def test_start_interview_job_not_saved(self, async_client: AsyncClient, test_db):
        """Test POST /interview/start - job exists but not in user's favorites"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create job but don't save to favorites
        job_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote"
        })
        
        request_data = {
            "job_id": job_id,
            "message": "Hello!"
        }
        
        response = await async_client.post("/interview/start", json=request_data, headers=auth_data["headers"])
        
        assert response.status_code == 403
        data = response.json()
        assert "saved jobs" in data["detail"].lower()

    @pytest.mark.asyncio
    @patch('app.services.llm_client.get_llm_response')
    async def test_continue_interview_success(self, mock_llm, async_client: AsyncClient, test_db):
        """Test POST /interview/continue - successful interview continuation"""
        mock_llm.return_value = "That's great experience! Can you tell me about a specific Python project you've worked on?"
        
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "technologies": ["Python", "Django"]
        })
        await add_job_to_user_favorites(test_db, user_id, job_id)
        
        request_data = {
            "job_id": job_id,
            "message": "I have 3 years of Python experience working with Django and FastAPI."
        }
        
        response = await async_client.post("/interview/continue", json=request_data, headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        
        interview_data = data["data"]
        assert "ai_response" in interview_data
        assert "timestamp" in interview_data
        assert "great experience" in interview_data["ai_response"].lower()

    @pytest.mark.asyncio
    async def test_continue_interview_empty_message(self, async_client: AsyncClient, test_db):
        """Test POST /interview/continue - empty message"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote"
        })
        await add_job_to_user_favorites(test_db, user_id, job_id)
        
        request_data = {
            "job_id": job_id,
            "message": ""  # Empty message
        }
        
        response = await async_client.post("/interview/continue", json=request_data, headers=auth_data["headers"])
        
        assert response.status_code == 400
        data = response.json()
        assert "cannot be empty" in data["detail"].lower()

    @pytest.mark.asyncio
    async def test_continue_interview_job_not_saved(self, async_client: AsyncClient, test_db):
        """Test POST /interview/continue - job not in user's favorites"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote"
        })
        
        request_data = {
            "job_id": job_id,
            "message": "I have experience with Python."
        }
        
        response = await async_client.post("/interview/continue", json=request_data, headers=auth_data["headers"])
        
        assert response.status_code == 403
        data = response.json()
        assert "saved jobs" in data["detail"].lower()

    @pytest.mark.asyncio
    async def test_interview_endpoints_no_auth(self, async_client: AsyncClient):
        """Test interview endpoints without authentication"""
        request_data = {
            "job_id": "507f1f77bcf86cd799439011",
            "message": "Hello!"
        }
        
        # Test start endpoint
        response = await async_client.post("/interview/start", json=request_data)
        assert response.status_code == 401
        
        # Test continue endpoint
        response = await async_client.post("/interview/continue", json=request_data)
        assert response.status_code == 401

    @pytest.mark.asyncio
    @patch('app.services.llm_client.get_llm_response')
    async def test_interview_llm_service_error(self, mock_llm, async_client: AsyncClient, test_db):
        """Test interview when LLM service has issues"""
        mock_llm.return_value = "I'm having trouble connecting right now. Please try again in a moment."
        
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        job_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote"
        })
        await add_job_to_user_favorites(test_db, user_id, job_id)
        
        request_data = {
            "job_id": job_id,
            "message": "Hello!"
        }
        
        response = await async_client.post("/interview/start", json=request_data, headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert "trouble connecting" in data["data"]["welcome_message"]

    @pytest.mark.asyncio
    @patch('app.services.llm_client.get_llm_response')
    async def test_complete_interview_flow(self, mock_llm, async_client: AsyncClient, test_db):
        """Test complete interview flow: get jobs -> start -> continue"""
        # Mock LLM responses
        mock_llm.side_effect = [
            "Welcome! Let's start with your background in Python development.",
            "Great! Can you tell me about a challenging project you've worked on?"
        ]
        
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create and save job
        job_id = await insert_test_job(test_db, {
            "title": "Senior Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "technologies": ["Python", "Django", "PostgreSQL"]
        })
        await add_job_to_user_favorites(test_db, user_id, job_id)
        
        # Step 1: Get interview jobs
        response = await async_client.get("/interview/jobs", headers=auth_data["headers"])
        assert response.status_code == 200
        jobs = response.json()["data"]
        assert len(jobs) == 1
        
        # Step 2: Start interview
        start_data = {
            "job_id": job_id,
            "message": "Hello! I'd like to practice for this interview."
        }
        response = await async_client.post("/interview/start", json=start_data, headers=auth_data["headers"])
        assert response.status_code == 200
        assert "background" in response.json()["data"]["welcome_message"]
        
        # Step 3: Continue interview
        continue_data = {
            "job_id": job_id,
            "message": "I have 5 years of Python experience with Django and FastAPI."
        }
        response = await async_client.post("/interview/continue", json=continue_data, headers=auth_data["headers"])
        assert response.status_code == 200
        assert "challenging project" in response.json()["data"]["ai_response"]