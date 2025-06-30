# tests/fixtures/user_fixtures.py
import factory
from faker import Faker
from typing import Dict, Any
from bson import ObjectId
from datetime import datetime

fake = Faker()

class UserFactory(factory.Factory):
    """Factory for creating test user data"""
    
    class Meta:
        model = dict
    
    _id = factory.LazyFunction(lambda: str(ObjectId()))
    full_name = factory.Faker('name')
    username = factory.LazyAttribute(lambda obj: fake.user_name().lower())
    email = factory.Faker('email')
    hashed_password = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LzWKRw8rKaVlOIe7O"  # "password123"
    favorite_jobs = factory.List([])
    is_active = True
    created_at = factory.LazyFunction(datetime.utcnow)
    updated_at = factory.LazyFunction(datetime.utcnow)

class UserCreateFactory(factory.Factory):
    """Factory for user creation data (registration)"""
    
    class Meta:
        model = dict
    
    full_name = factory.Faker('name')
    username = factory.LazyAttribute(lambda obj: fake.user_name().lower().replace('.', '_'))
    email = factory.Faker('email')
    password = "password123"
    favorite_jobs = []

class UserLoginFactory(factory.Factory):
    """Factory for user login data"""
    
    class Meta:
        model = dict
    
    email = factory.Faker('email')
    password = "password123"

class UserUpdateFactory(factory.Factory):
    """Factory for user update data"""
    
    class Meta:
        model = dict
    
    full_name = factory.Faker('name')
    username = factory.LazyAttribute(lambda obj: fake.user_name().lower().replace('.', '_'))
    email = factory.Faker('email')

# Predefined test users for consistent testing
def get_test_user_data() -> Dict[str, Any]:
    """Get a consistent test user for predictable testing"""
    return {
        "_id": "507f1f77bcf86cd799439011",
        "full_name": "Test User",
        "username": "testuser",
        "email": "test@example.com",
        "hashed_password": "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LzWKRw8rKaVlOIe7O",
        "favorite_jobs": [],
        "is_active": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }

def get_test_user_create_data() -> Dict[str, Any]:
    """Get test data for user creation"""
    return {
        "full_name": "Test User",
        "username": "testuser",
        "email": "test@example.com",
        "password": "password123",
        "favorite_jobs": []
    }

def get_test_user_login_data() -> Dict[str, Any]:
    """Get test data for user login"""
    return {
        "email": "test@example.com",
        "password": "password123"
    }