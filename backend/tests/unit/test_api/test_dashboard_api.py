# tests/api/test_dashboard_api.py
import pytest
from httpx import AsyncClient
from datetime import datetime, timedelta

from tests.helpers.test_database import insert_test_user, insert_test_job, add_job_to_user_favorites
from tests.helpers.auth_helpers import create_test_token


class TestDashboardEndpoint:
    """Test cases for Dashboard API endpoint"""

    @pytest.mark.asyncio
    async def test_dashboard_success_with_data(self, async_client: AsyncClient, test_db):
        """Test GET /dashboard - successful dashboard with user data"""
        # Create user
        user_data = {
            "full_name": "Dashboard User",
            "username": "dashuser",
            "email": "dash@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        auth_data = create_test_token(user_id)
        
        # Create jobs and save some to favorites
        job1_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "technologies": ["Python", "Django"],
            "created_at": datetime.utcnow()
        })
        job2_id = await insert_test_job(test_db, {
            "title": "React Developer", 
            "company_name": "WebCorp",
            "location": "New York",
            "technologies": ["React", "JavaScript"],
            "created_at": datetime.utcnow()
        })
        
        # Add jobs to user favorites
        await add_job_to_user_favorites(test_db, user_id, job1_id)
        await add_job_to_user_favorites(test_db, user_id, job2_id)
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        
        dashboard = data["data"]
        
        # Check user info
        assert dashboard["user"]["username"] == "dashuser"
        assert dashboard["user"]["email"] == "dash@example.com"
        assert dashboard["user"]["full_name"] == "Dashboard User"
        
        # Check stats
        assert dashboard["stats"]["saved_jobs_count"] == 2
        assert "new_jobs_count" in dashboard["stats"]
        
        # Check data sections
        assert "saved_jobs" in dashboard
        assert "recent_jobs" in dashboard
        assert "recommended_jobs" in dashboard
        assert len(dashboard["saved_jobs"]) == 2

    @pytest.mark.asyncio
    async def test_dashboard_new_user_no_data(self, async_client: AsyncClient, test_db):
        """Test GET /dashboard - new user with no saved jobs"""
        user_id = await insert_test_user(test_db, {
            "username": "newuser",
            "email": "new@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        })
        auth_data = create_test_token(user_id)
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 200
        data = response.json()
        
        dashboard = data["data"]
        assert dashboard["stats"]["saved_jobs_count"] == 0
        assert dashboard["saved_jobs"] == []
        assert "recent_jobs" in dashboard
        assert "recommended_jobs" in dashboard

    @pytest.mark.asyncio
    async def test_dashboard_recent_jobs(self, async_client: AsyncClient, test_db):
        """Test dashboard shows recent jobs"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create recent jobs
        recent_time = datetime.utcnow()
        for i in range(3):
            await insert_test_job(test_db, {
                "title": f"Recent Job {i}",
                "company_name": f"Company {i}",
                "location": "Remote",
                "created_at": recent_time - timedelta(hours=i)
            })
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 200
        dashboard = response.json()["data"]
        
        # Should have recent jobs (limited to 5 by default)
        assert len(dashboard["recent_jobs"]) <= 5
        assert len(dashboard["recent_jobs"]) >= 1

    @pytest.mark.asyncio
    async def test_dashboard_recommended_jobs(self, async_client: AsyncClient, test_db):
        """Test dashboard shows recommended jobs based on saved jobs"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create jobs with specific technologies
        python_job_id = await insert_test_job(test_db, {
            "title": "Python Developer",
            "company_name": "PyCorp",
            "location": "Remote",
            "technologies": ["Python", "Django"]
        })
        
        # Create related job with similar tech stack
        await insert_test_job(test_db, {
            "title": "Python Backend Engineer",
            "company_name": "BackendCorp", 
            "location": "Remote",
            "technologies": ["Python", "FastAPI"]
        })
        
        # Save the first job to establish preference
        await add_job_to_user_favorites(test_db, user_id, python_job_id)
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 200
        dashboard = response.json()["data"]
        
        # Should have recommendations based on Python preference
        assert "recommended_jobs" in dashboard

    @pytest.mark.asyncio
    async def test_dashboard_new_jobs_count(self, async_client: AsyncClient, test_db):
        """Test dashboard shows count of new jobs"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create jobs from different time periods
        now = datetime.utcnow()
        
        # Recent job (within last 7 days)
        await insert_test_job(test_db, {
            "title": "New Job",
            "company_name": "NewCorp",
            "location": "Remote",
            "created_at": now - timedelta(days=2)
        })
        
        # Old job (more than 7 days ago)
        await insert_test_job(test_db, {
            "title": "Old Job",
            "company_name": "OldCorp",
            "location": "Remote", 
            "created_at": now - timedelta(days=10)
        })
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 200
        dashboard = response.json()["data"]
        
        # Should count only recent jobs
        assert dashboard["stats"]["new_jobs_count"] >= 1

    @pytest.mark.asyncio
    async def test_dashboard_no_auth(self, async_client: AsyncClient):
        """Test GET /dashboard without authentication"""
        response = await async_client.get("/dashboard")
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_dashboard_user_not_found(self, async_client: AsyncClient):
        """Test GET /dashboard when user doesn't exist"""
        # Create token for non-existent user
        auth_data = create_test_token("507f1f77bcf86cd799439999")
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 404
        data = response.json()
        assert data["success"] is False

    @pytest.mark.asyncio
    async def test_dashboard_with_many_saved_jobs(self, async_client: AsyncClient, test_db):
        """Test dashboard limits saved jobs display"""
        user_id = await insert_test_user(test_db)
        auth_data = create_test_token(user_id)
        
        # Create and save 10 jobs
        for i in range(10):
            job_id = await insert_test_job(test_db, {
                "title": f"Job {i}",
                "company_name": f"Company {i}",
                "location": "Remote"
            })
            await add_job_to_user_favorites(test_db, user_id, job_id)
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 200
        dashboard = response.json()["data"]
        
        # Should limit to 5 saved jobs for dashboard
        assert len(dashboard["saved_jobs"]) == 5
        assert dashboard["stats"]["saved_jobs_count"] == 10  # But stats show total

    @pytest.mark.asyncio
    async def test_dashboard_user_profile_completion(self, async_client: AsyncClient, test_db):
        """Test dashboard includes user profile data"""
        user_data = {
            "full_name": "Complete User",
            "username": "completeuser",
            "email": "complete@example.com",
            "hashed_password": "hashed_password",
            "is_active": True
        }
        user_id = await insert_test_user(test_db, user_data)
        auth_data = create_test_token(user_id)
        
        response = await async_client.get("/dashboard", headers=auth_data["headers"])
        
        assert response.status_code == 200
        dashboard = response.json()["data"]
        
        user_info = dashboard["user"]
        assert user_info["username"] == "completeuser"
        assert user_info["email"] == "complete@example.com"
        assert user_info["full_name"] == "Complete User"
        assert "id" in user_info