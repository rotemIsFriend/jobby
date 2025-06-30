# tests/unit/test_models/test_job_model.py
import pytest
from datetime import datetime
from bson import ObjectId
from app.models.job import Job


class TestJobModel:
    """Unit tests for Job model"""
    
    def test_valid_job_creation(self):
        """Test creating a valid job"""
        job_data = {
            "_id": "507f1f77bcf86cd799439011",
            "external_id": "12345",
            "title": "Senior Python Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "experience_level": "Senior",
            "technologies": ["Python", "Django", "PostgreSQL"],
            "description": "We are looking for a Senior Python Developer...",
            "created_at": datetime.utcnow()
        }
        
        job = Job(**job_data)
        assert job.id == "507f1f77bcf86cd799439011"
        assert job.external_id == "12345"
        assert job.title == "Senior Python Developer"
        assert job.company_name == "TechCorp"
        assert job.location == "Remote"
        assert job.experience_level == "Senior"
        assert job.technologies == ["Python", "Django", "PostgreSQL"]
        assert "Senior Python Developer" in job.description

    def test_job_config_alias(self):
        """Test that _id field is properly aliased to id"""
        job_data = {
            "_id": "507f1f77bcf86cd799439011",
            "title": "Developer",
            "company_name": "Company",
            "location": "Location",
            "description": "Description"
        }
        
        job = Job(**job_data)
        assert job.id == "507f1f77bcf86cd799439011"
        
        # Test that both _id and id work in dict output
        job_dict = job.dict(by_alias=True)
        assert "_id" in job_dict

    def test_job_missing_required_fields(self):
        """Test job creation fails with missing required fields"""
        # Missing title
        with pytest.raises(ValueError):
            Job(
                company_name="Company",
                location="Location",
                description="Description"
            )
        
        # Missing company_name
        with pytest.raises(ValueError):
            Job(
                title="Developer",
                location="Location",
                description="Description"
            )
        
        # Missing location
        with pytest.raises(ValueError):
            Job(
                title="Developer",
                company_name="Company",
                description="Description"
            )
        
        # Missing description
        with pytest.raises(ValueError):
            Job(
                title="Developer",
                company_name="Company",
                location="Location"
            )

    def test_job_dict_conversion(self):
        """Test converting job to dictionary"""
        job_data = {
            "_id": "507f1f77bcf86cd799439011",
            "external_id": "12345",
            "title": "Developer",
            "company_name": "Company",
            "location": "Location",
            "experience_level": "Senior",
            "technologies": ["Python", "React"],
            "description": "Description",
            "created_at": datetime.utcnow()
        }
        
        job = Job(**job_data)
        job_dict = job.dict()
        
        assert "id" in job_dict or "_id" in job_dict
        assert job_dict["external_id"] == "12345"
        assert job_dict["title"] == "Developer"
        assert job_dict["company_name"] == "Company"
        assert job_dict["location"] == "Location"
        assert job_dict["experience_level"] == "Senior"
        assert job_dict["technologies"] == ["Python", "React"]
        assert job_dict["description"] == "Description"
        assert "created_at" in job_dict