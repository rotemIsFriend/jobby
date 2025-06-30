# tests/unit/test_db_handlers/test_user_handler.py
import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId

from app.db.user_handler import UserHandler
from tests.helpers.mock_services import create_mock_motor_database


class TestUserHandler:
    """Unit tests for UserHandler with mocked database"""
    
    @pytest.fixture
    def mock_db(self):
        """Create a mock database for testing"""
        return create_mock_motor_database()
    
    @pytest.fixture
    def user_handler(self, mock_db):
        """Create UserHandler with mock database"""
        return UserHandler(mock_db)

    def test_init(self, mock_db):
        """Test UserHandler initialization"""
        handler = UserHandler(mock_db)
        assert handler.collection == mock_db["users"]

    @pytest.mark.asyncio
    async def test_normalize_mongo_ids_dict(self, user_handler):
        """Test normalizing ObjectId in dictionary"""
        data = {
            "_id": ObjectId("507f1f77bcf86cd799439011"),
            "name": "Test User",
            "nested": {
                "_id": ObjectId("507f1f77bcf86cd799439012"),
                "value": "test"
            }
        }
        
        normalized = user_handler.normalize_mongo_ids(data)
        
        assert normalized["_id"] == "507f1f77bcf86cd799439011"
        assert normalized["name"] == "Test User"
        assert normalized["nested"]["_id"] == "507f1f77bcf86cd799439012"
        assert normalized["nested"]["value"] == "test"

    @pytest.mark.asyncio
    async def test_normalize_mongo_ids_list(self, user_handler):
        """Test normalizing ObjectId in list"""
        data = [
            {"_id": ObjectId("507f1f77bcf86cd799439011"), "name": "User 1"},
            {"_id": ObjectId("507f1f77bcf86cd799439012"), "name": "User 2"}
        ]
        
        normalized = user_handler.normalize_mongo_ids(data)
        
        assert len(normalized) == 2
        assert normalized[0]["_id"] == "507f1f77bcf86cd799439011"
        assert normalized[1]["_id"] == "507f1f77bcf86cd799439012"

    @pytest.mark.asyncio
    async def test_normalize_mongo_ids_primitive(self, user_handler):
        """Test normalizing primitive values"""
        assert user_handler.normalize_mongo_ids("string") == "string"
        assert user_handler.normalize_mongo_ids(123) == 123
        assert user_handler.normalize_mongo_ids(True) is True
        assert user_handler.normalize_mongo_ids(None) is None

    @pytest.mark.asyncio
    async def test_get_user_by_filter_invalid_id(self, user_handler, mock_db):
        """Test getting user by filter with invalid ObjectId"""
        query = {"_id": "invalid_id"}
        
        result = await user_handler.get_user_by_filter(query)
        
        assert result is None
        # Should not call find_one with invalid ID
        mock_db["users"].find_one.assert_not_called()

    @pytest.mark.asyncio
    async def test_get_user_by_id_invalid_id(self, user_handler, mock_db):
        """Test getting user by ID with invalid ObjectId"""
        result = await user_handler.get_user_by_id("invalid_id")
        
        assert result is None
        mock_db["users"].find_one.assert_not_called()

    @pytest.mark.asyncio
    async def test_update_user_invalid_id(self, user_handler, mock_db):
        """Test updating user with invalid ID"""
        result = await user_handler.update_user("invalid_id", {"username": "test"})
        
        assert result is None
        mock_db["users"].update_one.assert_not_called()

    @pytest.mark.asyncio
    async def test_delete_user_by_id_invalid_id(self, user_handler, mock_db):
        """Test deleting user with invalid ID"""
        result = await user_handler.delete_user_by_id("invalid_id")
        
        assert result is False
        mock_db["users"].delete_one.assert_not_called()

    @pytest.mark.asyncio
    async def test_normalize_mongo_ids_nested_complex(self, user_handler):
        """Test normalizing complex nested structures"""
        data = {
            "_id": ObjectId("507f1f77bcf86cd799439011"),
            "array": [
                {"_id": ObjectId("507f1f77bcf86cd799439012"), "name": "item1"},
                {"_id": ObjectId("507f1f77bcf86cd799439013"), "name": "item2"}
            ],
            "nested": {
                "deep": {
                    "_id": ObjectId("507f1f77bcf86cd799439014"),
                    "value": "deep_value"
                }
            }
        }
        
        normalized = user_handler.normalize_mongo_ids(data)
        
        assert normalized["_id"] == "507f1f77bcf86cd799439011"
        assert normalized["array"][0]["_id"] == "507f1f77bcf86cd799439012"
        assert normalized["array"][1]["_id"] == "507f1f77bcf86cd799439013"
        assert normalized["nested"]["deep"]["_id"] == "507f1f77bcf86cd799439014"