# tests/helpers/test_database.py
from typing import Dict, Any, List, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase, AsyncIOMotorCollection
from bson import ObjectId
from datetime import datetime
import sys
from pathlib import Path

# Add app to path
app_dir = Path(__file__).parent.parent.parent / "app"
sys.path.insert(0, str(app_dir))

async def insert_test_user(
    db: AsyncIOMotorDatabase,
    user_data: Optional[Dict[str, Any]] = None
) -> str:
    """
    Insert a test user directly into database
    
    Args:
        db: Test database instance
        user_data: Optional user data
    
    Returns:
        Inserted user ID as string
    """
    if user_data is None:
        user_data = {
            "full_name": "Test User",
            "username": "testuser",
            "email": "test@example.com",
            "hashed_password": "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LzWKRw8rKaVlOIe7O",
            "favorite_jobs": [],
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    
    result = await db.users.insert_one(user_data)
    return str(result.inserted_id)

async def insert_test_job(
    db: AsyncIOMotorDatabase,
    job_data: Optional[Dict[str, Any]] = None
) -> str:
    """
    Insert a test job directly into database
    
    Args:
        db: Test database instance
        job_data: Optional job data
    
    Returns:
        Inserted job ID as string
    """
    if job_data is None:
        job_data = {
            "external_id": "12345",
            "title": "Senior Full Stack Developer",
            "company_name": "TechCorp",
            "location": "Remote",
            "experience_level": "Senior",
            "technologies": ["React", "TypeScript", "Node.js", "MongoDB"],
            "description": "We are looking for a Senior Full Stack Developer...",
            "created_at": datetime.utcnow()
        }
    
    result = await db.jobs.insert_one(job_data)
    return str(result.inserted_id)

async def insert_multiple_test_jobs(
    db: AsyncIOMotorDatabase,
    count: int = 5,
    job_template: Optional[Dict[str, Any]] = None
) -> List[str]:
    """
    Insert multiple test jobs
    
    Args:
        db: Test database instance
        count: Number of jobs to create
        job_template: Optional template for job data
    
    Returns:
        List of inserted job IDs
    """
    job_ids = []
    
    for i in range(count):
        if job_template:
            job_data = job_template.copy()
            job_data["external_id"] = f"test_job_{i}"
            job_data["title"] = f"Test Job {i+1}"
        else:
            job_data = {
                "external_id": f"test_job_{i}",
                "title": f"Test Job {i+1}",
                "company_name": f"Company {i+1}",
                "location": "Remote",
                "experience_level": "Mid",
                "technologies": ["Python", "FastAPI"],
                "description": f"Description for test job {i+1}",
                "created_at": datetime.utcnow()
            }
        
        job_id = await insert_test_job(db, job_data)
        job_ids.append(job_id)
    
    return job_ids

async def add_job_to_user_favorites(
    db: AsyncIOMotorDatabase,
    user_id: str,
    job_id: str
) -> bool:
    """
    Add a job to user's favorites
    
    Args:
        db: Test database instance
        user_id: User ID
        job_id: Job ID to add
    
    Returns:
        True if successful
    """
    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$addToSet": {"favorite_jobs": job_id}}
    )
    return result.modified_count > 0

async def remove_job_from_user_favorites(
    db: AsyncIOMotorDatabase,
    user_id: str,
    job_id: str
) -> bool:
    """
    Remove a job from user's favorites
    
    Args:
        db: Test database instance
        user_id: User ID
        job_id: Job ID to remove
    
    Returns:
        True if successful
    """
    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$pull": {"favorite_jobs": job_id}}
    )
    return result.modified_count > 0

async def get_collection_count(
    db: AsyncIOMotorDatabase,
    collection_name: str
) -> int:
    """
    Get count of documents in collection
    
    Args:
        db: Database instance
        collection_name: Name of collection
    
    Returns:
        Number of documents
    """
    return await db[collection_name].count_documents({})

async def clear_collection(
    db: AsyncIOMotorDatabase,
    collection_name: str
) -> int:
    """
    Clear all documents from collection
    
    Args:
        db: Database instance
        collection_name: Name of collection
    
    Returns:
        Number of deleted documents
    """
    result = await db[collection_name].delete_many({})
    return result.deleted_count

async def setup_test_scenario_user_with_jobs(
    db: AsyncIOMotorDatabase,
    job_count: int = 3
) -> Dict[str, Any]:
    """
    Setup a complete test scenario with user and saved jobs
    
    Args:
        db: Database instance
        job_count: Number of jobs to create and save
    
    Returns:
        Dict with user_id, job_ids, and test data
    """
    # Create test user
    user_id = await insert_test_user(db)
    
    # Create test jobs
    job_ids = await insert_multiple_test_jobs(db, job_count)
    
    # Add jobs to user favorites
    for job_id in job_ids[:2]:  # Save first 2 jobs
        await add_job_to_user_favorites(db, user_id, job_id)
    
    return {
        "user_id": user_id,
        "job_ids": job_ids,
        "saved_job_ids": job_ids[:2],
        "unsaved_job_ids": job_ids[2:]
    }

class DatabaseTestMixin:
    """Mixin class with common database test methods"""
    
    @staticmethod
    async def verify_user_exists(db: AsyncIOMotorDatabase, user_id: str) -> bool:
        """Verify user exists in database"""
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        return user is not None
    
    @staticmethod
    async def verify_job_exists(db: AsyncIOMotorDatabase, job_id: str) -> bool:
        """Verify job exists in database"""
        job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        return job is not None
    
    @staticmethod
    async def get_user_favorite_count(db: AsyncIOMotorDatabase, user_id: str) -> int:
        """Get count of user's favorite jobs"""
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if user and "favorite_jobs" in user:
            return len(user["favorite_jobs"])
        return 0