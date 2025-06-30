# tests/fixtures/job_fixtures.py
import factory
from faker import Faker
from typing import Dict, Any, List
from bson import ObjectId
from datetime import datetime, timedelta
import random

fake = Faker()

# Common technology stacks for realistic test data
TECH_STACKS = [
    ["React", "TypeScript", "Node.js", "MongoDB"],
    ["Python", "FastAPI", "PostgreSQL", "Docker"],
    ["Vue.js", "JavaScript", "Express", "MySQL"],
    ["Angular", "TypeScript", "Spring Boot", "Java"],
    ["React Native", "JavaScript", "Firebase", "GraphQL"],
    ["Django", "Python", "PostgreSQL", "Redis"],
    ["Next.js", "React", "Prisma", "TypeScript"],
    ["Laravel", "PHP", "MySQL", "Vue.js"]
]

COMPANIES = [
    "TechCorp", "InnovateLabs", "DataSoft", "CloudWorks", "DevStudio",
    "StartupXYZ", "BigTech", "RemoteFirst", "DigitalFlow", "CodeCraft"
]

LOCATIONS = [
    "Remote", "New York, NY", "San Francisco, CA", "London, UK", 
    "Berlin, Germany", "Toronto, Canada", "Austin, TX", "Amsterdam, Netherlands"
]

EXPERIENCE_LEVELS = ["Junior", "Mid", "Senior", "Lead", "Principal"]

class JobFactory(factory.Factory):
    """Factory for creating test job data"""
    
    class Meta:
        model = dict
    
    _id = factory.LazyFunction(lambda: str(ObjectId()))
    external_id = factory.LazyFunction(lambda: str(random.randint(10000, 99999)))
    title = factory.LazyAttribute(lambda obj: f"{random.choice(['Senior', 'Mid-Level', 'Junior'])} {random.choice(['Software Engineer', 'Full Stack Developer', 'Backend Developer', 'Frontend Developer'])}")
    company_name = factory.LazyAttribute(lambda obj: random.choice(COMPANIES))
    location = factory.LazyAttribute(lambda obj: random.choice(LOCATIONS))
    experience_level = factory.LazyAttribute(lambda obj: random.choice(EXPERIENCE_LEVELS))
    technologies = factory.LazyAttribute(lambda obj: random.choice(TECH_STACKS))
    description = factory.Faker('text', max_nb_chars=500)
    created_at = factory.LazyFunction(lambda: datetime.utcnow() - timedelta(days=random.randint(0, 30)))

class RemoteJobFactory(JobFactory):
    """Factory for remote jobs specifically"""
    location = "Remote"

class RecentJobFactory(JobFactory):
    """Factory for recently posted jobs"""
    created_at = factory.LazyFunction(lambda: datetime.utcnow() - timedelta(hours=random.randint(1, 48)))

class ReactJobFactory(JobFactory):
    """Factory for React-specific jobs"""
    title = factory.LazyAttribute(lambda obj: f"{random.choice(['Senior', 'Mid-Level', 'Junior'])} React Developer")
    technologies = ["React", "TypeScript", "Node.js", "MongoDB", "AWS"]

class PythonJobFactory(JobFactory):
    """Factory for Python-specific jobs"""
    title = factory.LazyAttribute(lambda obj: f"{random.choice(['Senior', 'Mid-Level', 'Junior'])} Python Developer")
    technologies = ["Python", "FastAPI", "PostgreSQL", "Docker", "Redis"]

# Predefined test jobs for consistent testing
def get_test_job_data() -> Dict[str, Any]:
    """Get a consistent test job for predictable testing"""
    return {
        "_id": "507f1f77bcf86cd799439012",
        "external_id": "12345",
        "title": "Senior Full Stack Developer",
        "company_name": "TechCorp",
        "location": "Remote",
        "experience_level": "Senior",
        "technologies": ["React", "TypeScript", "Node.js", "MongoDB"],
        "description": "We are looking for a Senior Full Stack Developer to join our remote team. You will work with modern technologies and contribute to exciting projects.",
        "created_at": datetime.utcnow()
    }

def get_test_job_list(count: int = 5) -> List[Dict[str, Any]]:
    """Get a list of test jobs"""
    jobs = []
    for i in range(count):
        job = JobFactory()
        job["_id"] = f"507f1f77bcf86cd79943901{i}"
        jobs.append(job)
    return jobs

def get_remotive_api_response() -> Dict[str, Any]:
    """Mock Remotive API response structure"""
    return {
        "jobs": [
            {
                "id": 12345,
                "title": "Senior React Developer",
                "company_name": "RemoteTech",
                "candidate_required_location": "Remote",
                "description": "<p>We are looking for a Senior React Developer...</p>",
                "tags": ["React", "TypeScript", "Node.js"],
                "publication_date": "2024-01-15T10:00:00Z"
            },
            {
                "id": 12346,
                "title": "Python Backend Engineer",
                "company_name": "DataCorp",
                "candidate_required_location": "Remote",
                "description": "<p>Join our backend team working with Python...</p>",
                "tags": ["Python", "FastAPI", "PostgreSQL"],
                "publication_date": "2024-01-14T15:30:00Z"
            }
        ]
    }