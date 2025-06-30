# tests/helpers/mock_services.py
import json
from typing import Dict, Any, List
from unittest.mock import AsyncMock, MagicMock, patch
import responses
import httpx
from datetime import datetime

class MockOpenAIService:
    """Mock OpenAI service for testing"""
    
    @staticmethod
    def get_mock_interview_response(job_title: str = "Software Engineer") -> str:
        """Get a mock interview response"""
        return f"""Hello! I'm excited to help you prepare for the {job_title} position. 

Let's start with a fundamental question: Can you tell me about your experience with the technologies mentioned in this job posting? 

I'm particularly interested in hearing about specific projects where you've applied these skills and any challenges you've overcome.

Take your time to think about a comprehensive answer that showcases your expertise."""

    @staticmethod
    def get_mock_follow_up_response(user_message: str) -> str:
        """Get a mock follow-up response based on user input"""
        return f"""Thank you for sharing that information. That's a great example of problem-solving skills.

Follow-up question: Based on what you've told me about your experience, how would you approach debugging a performance issue in a production environment?

Please walk me through your step-by-step process, including any tools you would use and how you would prioritize the investigation."""

    @staticmethod
    async def mock_openai_call(*args, **kwargs) -> MagicMock:
        """Mock the OpenAI API call"""
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = MockOpenAIService.get_mock_interview_response()
        return mock_response

class MockRemotiveAPI:
    """Mock Remotive API for testing"""
    
    @staticmethod
    def get_mock_jobs_response() -> Dict[str, Any]:
        """Get mock Remotive API response"""
        return {
            "jobs": [
                {
                    "id": 12345,
                    "title": "Senior React Developer",
                    "company_name": "RemoteTech",
                    "candidate_required_location": "Remote",
                    "description": "<p>We are looking for a Senior React Developer to join our team. You will work with React, TypeScript, and Node.js on exciting projects.</p>",
                    "tags": ["React", "TypeScript", "Node.js", "MongoDB"],
                    "publication_date": "2024-01-15T10:00:00Z"
                },
                {
                    "id": 12346,
                    "title": "Python Backend Engineer",
                    "company_name": "DataCorp",
                    "candidate_required_location": "Remote",
                    "description": "<p>Join our backend team working with Python, FastAPI, and PostgreSQL. Build scalable APIs and microservices.</p>",
                    "tags": ["Python", "FastAPI", "PostgreSQL", "Docker"],
                    "publication_date": "2024-01-14T15:30:00Z"
                },
                {
                    "id": 12347,
                    "title": "Full Stack Developer",
                    "company_name": "StartupXYZ",
                    "candidate_required_location": "Remote",
                    "description": "<p>We need a versatile Full Stack Developer to work across our entire technology stack.</p>",
                    "tags": ["Vue.js", "Express", "MySQL", "AWS"],
                    "publication_date": "2024-01-13T09:15:00Z"
                }
            ]
        }

@responses.activate
def mock_remotive_api_success():
    """Setup successful Remotive API mock"""
    responses.add(
        responses.GET,
        "https://remotive.com/api/remote-jobs",
        json=MockRemotiveAPI.get_mock_jobs_response(),
        status=200
    )

@responses.activate  
def mock_remotive_api_failure():
    """Setup failed Remotive API mock"""
    responses.add(
        responses.GET,
        "https://remotive.com/api/remote-jobs",
        json={"error": "API temporarily unavailable"},
        status=503
    )

class MockLLMService:
    """Mock LLM service for testing"""
    
    @staticmethod
    def get_mock_llm_response() -> Dict[str, str]:
        """Get mock LLM service response"""
        return {
            "reply": "Hello! I'm excited to help you practice for this interview. Let's start with a question about your background and experience with the technologies mentioned in this job posting."
        }
    
    @staticmethod
    async def mock_llm_client_call(*args, **kwargs) -> str:
        """Mock the LLM client call"""
        return MockLLMService.get_mock_llm_response()["reply"]

def setup_httpx_mock_for_llm(mock_response: Dict[str, str] = None):
    """Setup httpx mock for LLM service"""
    if mock_response is None:
        mock_response = MockLLMService.get_mock_llm_response()
    
    async def mock_post(*args, **kwargs):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = mock_response
        mock_resp.raise_for_status.return_value = None
        return mock_resp
    
    return mock_post

class MockScheduler:
    """Mock APScheduler for testing"""
    
    def __init__(self):
        self.jobs = []
        self.running = False
    
    def add_job(self, func, trigger, **kwargs):
        """Mock add_job method"""
        job = {
            "func": func,
            "trigger": trigger,
            "kwargs": kwargs
        }
        self.jobs.append(job)
        return MagicMock(id=kwargs.get("id", "test-job"))
    
    def start(self):
        """Mock start method"""
        self.running = True
    
    def shutdown(self):
        """Mock shutdown method"""
        self.running = False
    
    def get_job(self, job_id):
        """Mock get_job method"""
        mock_job = MagicMock()
        mock_job.next_run_time = datetime.utcnow()
        return mock_job

def create_mock_motor_collection():
    """Create a mock Motor collection for testing"""
    mock_collection = AsyncMock()
    
    # Mock common collection methods
    mock_collection.find_one = AsyncMock(return_value=None)
    mock_collection.find = AsyncMock()
    mock_collection.insert_one = AsyncMock()
    mock_collection.update_one = AsyncMock()
    mock_collection.delete_one = AsyncMock()
    mock_collection.count_documents = AsyncMock(return_value=0)
    
    # Mock cursor methods for find()
    mock_cursor = AsyncMock()
    mock_cursor.to_list = AsyncMock(return_value=[])
    mock_cursor.sort = AsyncMock(return_value=mock_cursor)
    mock_cursor.limit = AsyncMock(return_value=mock_cursor)
    mock_cursor.skip = AsyncMock(return_value=mock_cursor)
    mock_collection.find.return_value = mock_cursor
    
    return mock_collection

# Utility functions for common mocking scenarios
def create_mock_motor_database():
    """Create a mock Motor database for testing"""
    mock_db = MagicMock()
    
    # Add mock collections
    mock_db.users = create_mock_motor_collection()
    mock_db.jobs = create_mock_motor_collection()
    mock_db.import_logs = create_mock_motor_collection()
    
    # Mock database-level methods
    mock_db.list_collection_names = AsyncMock(return_value=["users", "jobs", "import_logs"])
    
    return mock_db

def mock_datetime_now(fixed_datetime: datetime):
    """Create a mock for datetime.now() that returns fixed time"""
    return patch('datetime.datetime', wraps=datetime)

def create_mock_insert_result(inserted_id: str = "507f1f77bcf86cd799439011"):
    """Create a mock MongoDB insert result"""
    mock_result = MagicMock()
    mock_result.inserted_id = inserted_id
    mock_result.acknowledged = True
    return mock_result

def create_mock_update_result(modified_count: int = 1, matched_count: int = 1):
    """Create a mock MongoDB update result"""
    mock_result = MagicMock()
    mock_result.modified_count = modified_count
    mock_result.matched_count = matched_count
    mock_result.acknowledged = True
    return mock_result

def create_mock_delete_result(deleted_count: int = 1):
    """Create a mock MongoDB delete result"""
    mock_result = MagicMock()
    mock_result.deleted_count = deleted_count
    mock_result.acknowledged = True
    return mock_result

class MockHTTPXResponse:
    """Mock httpx response for testing"""
    
    def __init__(self, json_data: Dict[str, Any], status_code: int = 200):
        self.json_data = json_data
        self.status_code = status_code
        self.headers = {}
        self.text = json.dumps(json_data)
    
    def json(self):
        return self.json_data
    
    def raise_for_status(self):
        if self.status_code >= 400:
            raise httpx.HTTPStatusError(
                message=f"HTTP {self.status_code}",
                request=MagicMock(),
                response=self
            )

async def create_mock_httpx_client():
    """Create a mock httpx AsyncClient"""
    mock_client = AsyncMock()
    
    # Default successful responses
    mock_client.get.return_value = MockHTTPXResponse(
        MockRemotiveAPI.get_mock_jobs_response()
    )
    mock_client.post.return_value = MockHTTPXResponse(
        MockLLMService.get_mock_llm_response()
    )
    
    return mock_client

class MockJobImporter:
    """Mock job importer for testing"""
    
    def __init__(self):
        self.import_count = 0
    
    async def import_jobs_from_remotive(self) -> Dict[str, int]:
        """Mock job import from Remotive"""
        self.import_count += 1
        return {
            "added": 3,
            "skipped": 2
        }

class MockEmailService:
    """Mock email service for future email functionality"""
    
    def __init__(self):
        self.sent_emails = []
    
    async def send_email(self, to: str, subject: str, body: str):
        """Mock email sending"""
        email = {
            "to": to,
            "subject": subject, 
            "body": body,
            "sent_at": datetime.utcnow()
        }
        self.sent_emails.append(email)
        return True
    
    def get_sent_emails(self) -> List[Dict[str, Any]]:
        """Get list of sent emails"""
        return self.sent_emails
    
    def clear_sent_emails(self):
        """Clear sent emails list"""
        self.sent_emails.clear()

def setup_mock_environment():
    """Setup complete mock environment for testing"""
    mocks = {
        'openai': MockOpenAIService(),
        'remotive': MockRemotiveAPI(),
        'llm_service': MockLLMService(),
        'scheduler': MockScheduler(),
        'job_importer': MockJobImporter(),
        'email_service': MockEmailService()
    }
    return mocks

# Context managers for easy mocking
class MockExternalServices:
    """Context manager for mocking all external services"""
    
    def __init__(self):
        self.patches = []
        self.mocks = {}
    
    def __enter__(self):
        # Mock OpenAI
        openai_patch = patch('app.services.llm_client.get_llm_response')
        self.mocks['openai'] = openai_patch.start()
        self.mocks['openai'].return_value = MockOpenAIService.get_mock_interview_response()
        self.patches.append(openai_patch)
        
        # Mock httpx for Remotive API
        httpx_patch = patch('httpx.AsyncClient')
        mock_client = httpx_patch.start()
        mock_client.return_value.__aenter__.return_value.get.return_value = MockHTTPXResponse(
            MockRemotiveAPI.get_mock_jobs_response()
        )
        self.mocks['httpx'] = mock_client
        self.patches.append(httpx_patch)
        
        # Mock scheduler
        scheduler_patch = patch('app.services.scheduler.job_scheduler')
        self.mocks['scheduler'] = scheduler_patch.start()
        self.mocks['scheduler'].start_scheduler = MagicMock()
        self.mocks['scheduler'].stop_scheduler = MagicMock()
        self.patches.append(scheduler_patch)
        
        return self.mocks
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        for patch_obj in self.patches:
            patch_obj.stop()
        self.patches.clear()
        self.mocks.clear()

# Decorators for common mocking scenarios
def mock_all_external_services(func):
    """Decorator to mock all external services for a test"""
    async def wrapper(*args, **kwargs):
        with MockExternalServices():
            return await func(*args, **kwargs)
    return wrapper

def mock_openai_only(func):
    """Decorator to mock only OpenAI service"""
    async def wrapper(*args, **kwargs):
        with patch('app.services.llm_client.get_llm_response') as mock_openai:
            mock_openai.return_value = MockOpenAIService.get_mock_interview_response()
            return await func(*args, **kwargs)
    return wrapper

def mock_remotive_only(func):
    """Decorator to mock only Remotive API"""
    async def wrapper(*args, **kwargs):
        with patch('httpx.AsyncClient') as mock_client:
            mock_client.return_value.__aenter__.return_value.get.return_value = MockHTTPXResponse(
                MockRemotiveAPI.get_mock_jobs_response()
            )
            return await func(*args, **kwargs)
    return wrapper

# Additional utility functions for testing
def create_mock_user_document(user_id: str = "test_user_123") -> Dict[str, Any]:
    """Create a mock user document for testing"""
    return {
        "_id": user_id,
        "username": "testuser",
        "email": "test@example.com",
        "created_at": datetime.utcnow(),
        "last_login": datetime.utcnow(),
        "preferences": {
            "job_alerts": True,
            "interview_reminders": True
        }
    }

def create_mock_job_document(job_id: int = 12345) -> Dict[str, Any]:
    """Create a mock job document for testing"""
    return {
        "_id": str(job_id),
        "title": "Senior Python Developer",
        "company_name": "TechCorp",
        "description": "We are looking for a Senior Python Developer...",
        "tags": ["Python", "Django", "PostgreSQL"],
        "candidate_required_location": "Remote",
        "publication_date": "2024-01-15T10:00:00Z",
        "imported_at": datetime.utcnow()
    }

def create_mock_import_log(status: str = "success") -> Dict[str, Any]:
    """Create a mock import log document for testing"""
    return {
        "_id": "import_log_123",
        "timestamp": datetime.utcnow(),
        "source": "remotive",
        "status": status,
        "jobs_added": 5,
        "jobs_skipped": 2,
        "error_message": None if status == "success" else "API rate limit exceeded"
    }

class MockWebSocketManager:
    """Mock WebSocket manager for testing real-time features"""
    
    def __init__(self):
        self.connected_clients = []
        self.messages_sent = []
    
    async def connect(self, websocket):
        """Mock WebSocket connection"""
        self.connected_clients.append(websocket)
    
    async def disconnect(self, websocket):
        """Mock WebSocket disconnection"""
        if websocket in self.connected_clients:
            self.connected_clients.remove(websocket)
    
    async def send_message(self, message: str, websocket=None):
        """Mock sending message to WebSocket"""
        self.messages_sent.append({
            "message": message,
            "timestamp": datetime.utcnow(),
            "websocket": websocket
        })
    
    async def broadcast(self, message: str):
        """Mock broadcasting message to all connected clients"""
        for client in self.connected_clients:
            await self.send_message(message, client)

# Mock data generators
def generate_mock_jobs(count: int = 10) -> List[Dict[str, Any]]:
    """Generate multiple mock job documents"""
    jobs = []
    for i in range(count):
        job = create_mock_job_document(job_id=12345 + i)
        job["title"] = f"Job Title {i+1}"
        job["company_name"] = f"Company {i+1}"
        jobs.append(job)
    return jobs

def generate_mock_users(count: int = 5) -> List[Dict[str, Any]]:
    """Generate multiple mock user documents"""
    users = []
    for i in range(count):
        user = create_mock_user_document(user_id=f"user_{i+1}")
        user["username"] = f"testuser{i+1}"
        user["email"] = f"test{i+1}@example.com"
        users.append(user)
    return users

# Configuration for different test scenarios
TEST_SCENARIOS = {
    "api_success": {
        "remotive_status": 200,
        "openai_working": True,
        "db_available": True
    },
    "api_failure": {
        "remotive_status": 503,
        "openai_working": False,
        "db_available": True
    },
    "db_failure": {
        "remotive_status": 200,
        "openai_working": True,
        "db_available": False
    },
    "complete_failure": {
        "remotive_status": 503,
        "openai_working": False,
        "db_available": False
    }
}

def setup_scenario_mocks(scenario: str):
    """Setup mocks based on predefined test scenarios"""
    if scenario not in TEST_SCENARIOS:
        raise ValueError(f"Unknown scenario: {scenario}")
    
    config = TEST_SCENARIOS[scenario]
    mocks = {}
    
    # Setup based on scenario
    if config["remotive_status"] == 200:
        mocks["remotive"] = mock_remotive_api_success()
    else:
        mocks["remotive"] = mock_remotive_api_failure()
    
    if config["openai_working"]:
        mocks["openai"] = MockOpenAIService()
    else:
        mocks["openai"] = MagicMock(side_effect=Exception("OpenAI API unavailable"))
    
    if config["db_available"]:
        mocks["database"] = create_mock_motor_database()
    else:
        mocks["database"] = MagicMock(side_effect=Exception("Database connection failed"))
    
    return mocks