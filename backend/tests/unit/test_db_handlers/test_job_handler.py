# tests/unit/test_db_handlers/test_job_handler.py
import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime, timedelta
from bson import ObjectId
from bson.errors import InvalidId

from app.db.jobs_handler import JobsHandler
from tests.helpers.mock_services import create_mock_motor_database


class TestJobsHandler:
    """Unit tests for JobsHandler with mocked database"""
    
    @pytest.fixture
    def mock_db(self):
        """Create a mock database for testing"""
        return create_mock_motor_database()
    
    @pytest.fixture
    def job_handler(self, mock_db):
        """Create JobsHandler with mock database"""
        return JobsHandler(mock_db)

    def test_init(self, mock_db):
        """Test JobsHandler initialization"""
        handler = JobsHandler(mock_db)
        assert handler.db == mock_db
        assert handler.collection == mock_db["jobs"]
        assert handler.users == mock_db["users"]

    @pytest.mark.asyncio
    async def test_normalize_mongo_ids_job_data(self, job_handler):
        """Test normalizing ObjectId in job data"""
        job_data = {
            "_id": ObjectId("507f1f77bcf86cd799439011"),
            "title": "Python Developer",
            "company_name": "TechCorp",
            "technologies": ["Python", "Django"]
        }
        
        normalized = job_handler.normalize_mongo_ids(job_data)
        
        assert normalized["_id"] == "507f1f77bcf86cd799439011"
        assert normalized["title"] == "Python Developer"
        assert normalized["company_name"] == "TechCorp"
        assert normalized["technologies"] == ["Python", "Django"]

    @pytest.mark.asyncio
    async def test_get_job_by_id_invalid_id(self, job_handler, mock_db):
        """Test getting job by ID with invalid ObjectId"""
        with pytest.raises(Exception):  # Should raise AppException.invalid_id_exception
            await job_handler.get_job_by_id("invalid_id")

    @pytest.mark.asyncio
    async def test_get_saved_jobs_for_user_invalid_id(self, job_handler, mock_db):
        """Test getting saved jobs with invalid user ID"""
        with pytest.raises(Exception):  # Should raise AppException.invalid_id_exception
            await job_handler.get_saved_jobs_for_user("invalid_id")

    @pytest.mark.asyncio
    async def test_save_job_for_user_job_not_found(self, job_handler, mock_db):
        """Test saving job when job doesn't exist"""
        user_id = "507f1f77bcf86cd799439011"
        job_id = "507f1f77bcf86cd799439021"
        
        mock_db["jobs"].find_one.return_value = None
        
        with pytest.raises(Exception):  # Should raise AppException.job_not_found_exception
            await job_handler.save_job_for_user(user_id, job_id)

    @pytest.mark.asyncio
    async def test_save_job_for_user_invalid_ids(self, job_handler, mock_db):
        """Test saving job with invalid IDs"""
        with pytest.raises(Exception):  # Should raise AppException.invalid_id_exception
            await job_handler.save_job_for_user("invalid_user_id", "507f1f77bcf86cd799439021")
        
        with pytest.raises(Exception):  # Should raise AppException.invalid_id_exception
            await job_handler.save_job_for_user("507f1f77bcf86cd799439011", "invalid_job_id")

    @pytest.mark.asyncio
    async def test_remove_saved_job_invalid_ids(self, job_handler, mock_db):
        """Test removing saved job with invalid IDs"""
        with pytest.raises(Exception):  # Should raise AppException.invalid_id_exception
            await job_handler.remove_saved_job("invalid_user_id", "507f1f77bcf86cd799439021")

    @pytest.mark.asyncio
    async def test_get_dashboard_stats_error_handling(self, job_handler, mock_db):
        """Test dashboard stats with error handling"""
        user_id = "507f1f77bcf86cd799439011"
        
        # Mock exception during stats generation
        with patch.object(job_handler, 'get_saved_jobs_for_user', side_effect=Exception("DB Error")):
            result = await job_handler.get_dashboard_stats(user_id)
        
        # Should return default fallback values
        assert result["saved_count"] == 0
        assert result["new_jobs_count"] == 0
        assert result["top_technologies"] == ["React", "Python", "Node.js", "TypeScript", "AWS"]

    @pytest.mark.asyncio
    async def test_get_jobs_by_technologies_empty_list(self, job_handler, mock_db):
        """Test getting jobs by technologies with empty list"""
        result = await job_handler.get_jobs_by_technologies([])
        
        assert result == []
        mock_db["jobs"].find.assert_not_called()