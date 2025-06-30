# tests/unit/test_services/test_token_handler.py
import pytest
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
from app.services.token_handler import TokenHandler
from app.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES


class TestTokenHandler:
    """Unit tests for TokenHandler JWT operations"""
    
    def test_create_access_token_basic(self):
        """Test basic token creation"""
        data = {"sub": "user123"}
        token = TokenHandler.create_access_token(data)
        
        # Token should be a string
        assert isinstance(token, str)
        
        # Token should have 3 parts separated by dots (JWT format)
        parts = token.split('.')
        assert len(parts) == 3
        
        # Should be able to decode the token
        decoded = TokenHandler.decode_access_token(token)
        assert decoded is not None
        assert decoded["sub"] == "user123"

    def test_create_access_token_with_custom_expiry(self):
        """Test token creation with custom expiry"""
        data = {"sub": "user123"}
        custom_expire = timedelta(minutes=60)  # 1 hour
        token = TokenHandler.create_access_token(data, expires_delta=custom_expire)
        
        # Decode and check expiry
        decoded = TokenHandler.decode_access_token(token)
        assert decoded is not None
        
        # Check that expiry is approximately 1 hour from now
        exp_timestamp = decoded["exp"]
        expected_exp = datetime.now(timezone.utc) + custom_expire
        actual_exp = datetime.fromtimestamp(exp_timestamp, tz=timezone.utc)
        
        # Allow 5 second tolerance for test execution time
        time_diff = abs((actual_exp - expected_exp).total_seconds())
        assert time_diff < 5

    def test_create_access_token_default_expiry(self):
        """Test token creation with default expiry"""
        data = {"sub": "user123"}
        token = TokenHandler.create_access_token(data)
        
        decoded = TokenHandler.decode_access_token(token)
        assert decoded is not None
        
        # Check that expiry uses default from config
        exp_timestamp = decoded["exp"]
        expected_exp = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        actual_exp = datetime.fromtimestamp(exp_timestamp, tz=timezone.utc)
        
        # Allow 5 second tolerance
        time_diff = abs((actual_exp - expected_exp).total_seconds())
        assert time_diff < 5

    def test_create_access_token_with_additional_data(self):
        """Test token creation with additional claims"""
        data = {
            "sub": "user123",
            "username": "johndoe",
            "email": "john@example.com",
            "role": "user"
        }
        token = TokenHandler.create_access_token(data)
        
        decoded = TokenHandler.decode_access_token(token)
        assert decoded is not None
        assert decoded["sub"] == "user123"
        assert decoded["username"] == "johndoe"
        assert decoded["email"] == "john@example.com"
        assert decoded["role"] == "user"

    def test_decode_access_token_valid(self):
        """Test decoding valid token"""
        data = {"sub": "user123", "username": "johndoe"}
        token = TokenHandler.create_access_token(data)
        
        decoded = TokenHandler.decode_access_token(token)
        assert decoded is not None
        assert isinstance(decoded, dict)
        assert decoded["sub"] == "user123"
        assert decoded["username"] == "johndoe"
        assert "exp" in decoded

    def test_decode_access_token_invalid(self):
        """Test decoding invalid token"""
        invalid_tokens = [
            "invalid.token.here",
            "not_a_jwt_token",
            "",
            "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.invalid.signature",
        ]
        
        for invalid_token in invalid_tokens:
            decoded = TokenHandler.decode_access_token(invalid_token)
            assert decoded is None

    def test_decode_access_token_expired(self):
        """Test decoding expired token"""
        data = {"sub": "user123"}
        # Create token that expires immediately
        expired_token = TokenHandler.create_access_token(data, expires_delta=timedelta(seconds=-1))
        
        # Should return None for expired token
        decoded = TokenHandler.decode_access_token(expired_token)
        assert decoded is None

    def test_decode_access_token_wrong_secret(self):
        """Test decoding token with wrong secret"""
        data = {"sub": "user123"}
        
        # Create token with different secret
        wrong_secret_token = jwt.encode(
            {"sub": "user123", "exp": datetime.now(timezone.utc) + timedelta(minutes=30)},
            "wrong_secret",
            algorithm=ALGORITHM
        )
        
        # Should return None when decoding with correct secret
        decoded = TokenHandler.decode_access_token(wrong_secret_token)
        assert decoded is None

    def test_token_payload_preservation(self):
        """Test that all payload data is preserved"""
        original_data = {
            "sub": "user123",
            "iat": datetime.now(timezone.utc),
            "custom_field": "custom_value",
            "number_field": 42,
            "boolean_field": True,
            "list_field": ["item1", "item2"],
            "dict_field": {"nested": "value"}
        }
        
        token = TokenHandler.create_access_token(original_data)
        decoded = TokenHandler.decode_access_token(token)
        
        assert decoded is not None
        assert decoded["sub"] == "user123"
        assert decoded["custom_field"] == "custom_value"
        assert decoded["number_field"] == 42
        assert decoded["boolean_field"] is True
        assert decoded["list_field"] == ["item1", "item2"]
        assert decoded["dict_field"] == {"nested": "value"}

    def test_token_expiry_boundary(self):
        """Test token right at expiry boundary"""
        data = {"sub": "user123"}
        
        # Create token that expires in 1 second
        token = TokenHandler.create_access_token(data, expires_delta=timedelta(seconds=1))
        
        # Should be valid immediately
        decoded = TokenHandler.decode_access_token(token)
        assert decoded is not None
        assert decoded["sub"] == "user123"
        
        # Wait for expiry and test again
        import time
        time.sleep(2)
        
        # Should be invalid after expiry
        decoded_after_expiry = TokenHandler.decode_access_token(token)
        assert decoded_after_expiry is None

    def test_multiple_tokens_independence(self):
        """Test that multiple tokens work independently"""
        data1 = {"sub": "user1", "role": "admin"}
        data2 = {"sub": "user2", "role": "user"}
        data3 = {"sub": "user3", "role": "moderator"}
        
        token1 = TokenHandler.create_access_token(data1)
        token2 = TokenHandler.create_access_token(data2)
        token3 = TokenHandler.create_access_token(data3)
        
        # All tokens should be different
        assert token1 != token2
        assert token2 != token3
        assert token1 != token3
        
        # Each should decode to correct data
        decoded1 = TokenHandler.decode_access_token(token1)
        decoded2 = TokenHandler.decode_access_token(token2)
        decoded3 = TokenHandler.decode_access_token(token3)
        
        assert decoded1["sub"] == "user1" and decoded1["role"] == "admin"
        assert decoded2["sub"] == "user2" and decoded2["role"] == "user"
        assert decoded3["sub"] == "user3" and decoded3["role"] == "moderator"

    def test_token_with_none_values(self):
        """Test token creation with None values"""
        data = {
            "sub": "user123",
            "optional_field": None,
            "username": "johndoe"
        }
        
        token = TokenHandler.create_access_token(data)
        decoded = TokenHandler.decode_access_token(token)
        
        assert decoded is not None
        assert decoded["sub"] == "user123"
        assert decoded["username"] == "johndoe"
        # None values should be preserved
        assert "optional_field" in decoded
        assert decoded["optional_field"] is None

    def test_token_with_empty_string_values(self):
        """Test token creation with empty string values"""
        data = {
            "sub": "",  # Empty subject
            "username": "johndoe",
            "empty_field": ""
        }
        
        token = TokenHandler.create_access_token(data)
        decoded = TokenHandler.decode_access_token(token)
        
        assert decoded is not None
        assert decoded["sub"] == ""
        assert decoded["username"] == "johndoe"
        assert decoded["empty_field"] == ""

    def test_token_algorithm_consistency(self):
        """Test that tokens use correct algorithm"""
        data = {"sub": "user123"}
        token = TokenHandler.create_access_token(data)
        
        # Manually decode to check algorithm
        header = jwt.get_unverified_header(token)
        assert header["alg"] == ALGORITHM
        assert header["typ"] == "JWT"

    def test_large_payload_token(self):
        """Test token with large payload"""
        large_data = {
            "sub": "user123",
            "large_field": "x" * 1000,  # Large string
            "permissions": [f"permission_{i}" for i in range(100)],  # Large list
            "metadata": {f"key_{i}": f"value_{i}" for i in range(50)}  # Large dict
        }
        
        token = TokenHandler.create_access_token(large_data)
        decoded = TokenHandler.decode_access_token(token)
        
        assert decoded is not None
        assert decoded["sub"] == "user123"
        assert len(decoded["large_field"]) == 1000
        assert len(decoded["permissions"]) == 100
        assert len(decoded["metadata"]) == 50

    def test_unicode_in_token_payload(self):
        """Test token with unicode characters"""
        unicode_data = {
            "sub": "user123",
            "name": "José María",
            "message": "Hello 世界 🌍",
            "emoji_field": "🔐🚀✨"
        }
        
        token = TokenHandler.create_access_token(unicode_data)
        decoded = TokenHandler.decode_access_token(token)
        
        assert decoded is not None
        assert decoded["sub"] == "user123"
        assert decoded["name"] == "José María"
        assert decoded["message"] == "Hello 世界 🌍"
        assert decoded["emoji_field"] == "🔐🚀✨"

    def test_token_creation_edge_cases(self):
        """Test token creation edge cases"""
        # Empty data dictionary
        empty_token = TokenHandler.create_access_token({})
        decoded_empty = TokenHandler.decode_access_token(empty_token)
        assert decoded_empty is not None
        assert "exp" in decoded_empty  # Should still have expiry
        
        # Very short expiry
        short_expire_token = TokenHandler.create_access_token(
            {"sub": "user123"}, 
            expires_delta=timedelta(microseconds=1)
        )
        # Should still be valid token format
        assert isinstance(short_expire_token, str)
        assert len(short_expire_token.split('.')) == 3

    def test_decode_malformed_tokens(self):
        """Test decoding various malformed tokens"""
        malformed_tokens = [
            None,
            123,
            [],
            {},
            "onlyonepart",
            "two.parts",
            "four.parts.are.invalid",
            "valid.looking.but_invalid_base64!",
        ]
        
        for malformed_token in malformed_tokens:
            try:
                decoded = TokenHandler.decode_access_token(malformed_token)
                assert decoded is None
            except (TypeError, AttributeError):
                # These exceptions are acceptable for completely wrong types
                pass