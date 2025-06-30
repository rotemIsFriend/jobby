# tests/helpers/auth_helpers.py
from typing import Dict, Any, Optional
from httpx import AsyncClient
from fastapi.testclient import TestClient
import sys
from pathlib import Path

# Add app to path
app_dir = Path(__file__).parent.parent.parent / "app"
sys.path.insert(0, str(app_dir))

from app.services.token_handler import TokenHandler
from app.services.auth_service import AuthService

async def create_test_user(
    client: AsyncClient, 
    user_data: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Create a test user via API and return user data with token
    
    Args:
        client: HTTP test client
        user_data: Optional user data, uses default if not provided
    
    Returns:
        Dict with user data and access token
    """
    if user_data is None:
        user_data = {
            "full_name": "Test User",
            "username": "testuser",
            "email": "test@example.com",
            "password": "password123"
        }
    
    response = await client.post("/auth/register", json=user_data)
    assert response.status_code == 200
    
    result = response.json()
    return {
        "user_data": user_data,
        "token": result["data"]["access_token"],
        "headers": {"Authorization": f"Bearer {result['data']['access_token']}"}
    }

async def login_test_user(
    client: AsyncClient,
    email: str = "test@example.com",
    password: str = "password123"
) -> Dict[str, Any]:
    """
    Login a test user and return token data
    
    Args:
        client: HTTP test client
        email: User email
        password: User password
    
    Returns:
        Dict with token and headers
    """
    login_data = {"email": email, "password": password}
    response = await client.post("/auth/login", json=login_data)
    assert response.status_code == 200
    
    result = response.json()
    return {
        "token": result["data"]["access_token"],
        "headers": {"Authorization": f"Bearer {result['data']['access_token']}"}
    }

def create_test_token(user_id: str = "507f1f77bcf86cd799439011") -> Dict[str, Any]:
    """
    Create a test JWT token without API call
    
    Args:
        user_id: User ID to encode in token
    
    Returns:
        Dict with token and headers
    """
    token = TokenHandler.create_access_token({"sub": user_id})
    return {
        "token": token,
        "headers": {"Authorization": f"Bearer {token}"},
        "user_id": user_id
    }

def get_auth_headers(token: str) -> Dict[str, str]:
    """
    Get authorization headers for requests
    
    Args:
        token: JWT token
    
    Returns:
        Headers dict with Authorization
    """
    return {"Authorization": f"Bearer {token}"}

def hash_test_password(password: str = "password123") -> str:
    """
    Hash a password for test user creation
    
    Args:
        password: Plain text password
    
    Returns:
        Hashed password
    """
    return AuthService.hash_password(password)

def verify_test_password(password: str, hashed: str) -> bool:
    """
    Verify a password against hash
    
    Args:
        password: Plain text password
        hashed: Hashed password
    
    Returns:
        True if password matches
    """
    return AuthService.verify_password(password, hashed)

async def create_multiple_test_users(
    client: AsyncClient,
    count: int = 3
) -> list[Dict[str, Any]]:
    """
    Create multiple test users for testing
    
    Args:
        client: HTTP test client
        count: Number of users to create
    
    Returns:
        List of user data with tokens
    """
    users = []
    for i in range(count):
        user_data = {
            "full_name": f"Test User {i+1}",
            "username": f"testuser{i+1}",
            "email": f"test{i+1}@example.com",
            "password": "password123"
        }
        user = await create_test_user(client, user_data)
        users.append(user)
    
    return users

class AuthTestMixin:
    """Mixin class with common auth test methods"""
    
    @staticmethod
    async def register_user(client: AsyncClient, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Register a user and return response data"""
        response = await client.post("/auth/register", json=user_data)
        return response.json()
    
    @staticmethod
    async def login_user(client: AsyncClient, email: str, password: str) -> Dict[str, Any]:
        """Login a user and return response data"""
        login_data = {"email": email, "password": password}
        response = await client.post("/auth/login", json=login_data)
        return response.json()
    
    @staticmethod
    def get_user_headers(token: str) -> Dict[str, str]:
        """Get headers with authorization token"""
        return {"Authorization": f"Bearer {token}"}