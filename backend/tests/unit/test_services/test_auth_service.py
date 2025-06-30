# tests/unit/test_services/test_auth_service.py
import pytest
from app.services.auth_service import AuthService


class TestAuthService:
    """Unit tests for AuthService password hashing and verification"""
    
    def test_hash_password(self):
        """Test password hashing"""
        password = "password123"
        hashed = AuthService.hash_password(password)
        
        # Hash should be different from original password
        assert hashed != password
        
        # Hash should be a string
        assert isinstance(hashed, str)
        
        # Hash should start with bcrypt identifier
        assert hashed.startswith("$2b$")
        
        # Hash should be of expected length (bcrypt hashes are typically 60 chars)
        assert len(hashed) == 60

    def test_hash_password_different_results(self):
        """Test that hashing the same password twice gives different results"""
        password = "password123"
        hash1 = AuthService.hash_password(password)
        hash2 = AuthService.hash_password(password)
        
        # Different salts should produce different hashes
        assert hash1 != hash2
        
        # But both should verify correctly
        assert AuthService.verify_password(password, hash1)
        assert AuthService.verify_password(password, hash2)

    def test_verify_password_correct(self):
        """Test password verification with correct password"""
        password = "password123"
        hashed = AuthService.hash_password(password)
        
        # Correct password should verify
        assert AuthService.verify_password(password, hashed) is True

    def test_verify_password_incorrect(self):
        """Test password verification with incorrect password"""
        password = "password123"
        wrong_password = "wrongpassword"
        hashed = AuthService.hash_password(password)
        
        # Wrong password should not verify
        assert AuthService.verify_password(wrong_password, hashed) is False

    def test_hash_empty_password(self):
        """Test hashing empty password"""
        empty_password = ""
        hashed = AuthService.hash_password(empty_password)
        
        # Should still produce a valid hash
        assert isinstance(hashed, str)
        assert hashed.startswith("$2b$")
        
        # Should verify correctly
        assert AuthService.verify_password(empty_password, hashed) is True

    def test_hash_long_password(self):
        """Test hashing very long password"""
        long_password = "a" * 1000  # Very long password
        hashed = AuthService.hash_password(long_password)
        
        # Should still work
        assert isinstance(hashed, str)
        assert hashed.startswith("$2b$")
        assert AuthService.verify_password(long_password, hashed) is True

    def test_hash_special_characters(self):
        """Test hashing password with special characters"""
        special_password = "p@$$w0rd!@#$%^&*()_+-=[]{}|;':\",./<>?"
        hashed = AuthService.hash_password(special_password)
        
        # Should handle special characters correctly
        assert isinstance(hashed, str)
        assert hashed.startswith("$2b$")
        assert AuthService.verify_password(special_password, hashed) is True

    def test_hash_unicode_password(self):
        """Test hashing password with unicode characters"""
        unicode_password = "pässwörd123🔐"
        hashed = AuthService.hash_password(unicode_password)
        
        # Should handle unicode correctly
        assert isinstance(hashed, str)
        assert hashed.startswith("$2b$")
        assert AuthService.verify_password(unicode_password, hashed) is True

    def test_verify_case_sensitive(self):
        """Test that password verification is case sensitive"""
        password = "Password123"
        hashed = AuthService.hash_password(password)
        
        # Correct case should verify
        assert AuthService.verify_password("Password123", hashed) is True
        
        # Wrong case should not verify
        assert AuthService.verify_password("password123", hashed) is False
        assert AuthService.verify_password("PASSWORD123", hashed) is False

    def test_verify_whitespace_sensitive(self):
        """Test that password verification is whitespace sensitive"""
        password = "password123"
        hashed = AuthService.hash_password(password)
        
        # Exact password should verify
        assert AuthService.verify_password("password123", hashed) is True
        
        # Password with extra whitespace should not verify
        assert AuthService.verify_password(" password123", hashed) is False
        assert AuthService.verify_password("password123 ", hashed) is False
        assert AuthService.verify_password(" password123 ", hashed) is False

    def test_hash_none_input(self):
        """Test hashing None input (should raise error or handle gracefully)"""
        with pytest.raises((TypeError, AttributeError)):
            AuthService.hash_password(None)

    def test_multiple_hash_verify_cycles(self):
        """Test multiple hash and verify cycles"""
        passwords = [
            "password1",
            "password2", 
            "different_password",
            "123456789",
            "special!@#chars"
        ]
        
        hashes = []
        
        # Hash all passwords
        for password in passwords:
            hashed = AuthService.hash_password(password)
            hashes.append(hashed)
            
            # Each should verify immediately
            assert AuthService.verify_password(password, hashed) is True
        
        # Cross-verify (wrong password with wrong hash should fail)
        for i, password in enumerate(passwords):
            for j, hashed in enumerate(hashes):
                if i == j:
                    # Correct password-hash pair
                    assert AuthService.verify_password(password, hashed) is True
                else:
                    # Wrong password-hash pair
                    assert AuthService.verify_password(password, hashed) is False

    def test_hash_deterministic_with_same_rounds(self):
        """Test that bcrypt hashing uses consistent parameters"""
        password = "test_password"
        hash1 = AuthService.hash_password(password)
        hash2 = AuthService.hash_password(password)
        
        # Both hashes should use the same bcrypt version and rounds
        # Extract the algorithm and rounds part (first 7 characters)
        assert hash1[:7] == hash2[:7]  # Should both be "$2b$12$" or similar
        
        # But the salt and hash parts should be different
        assert hash1 != hash2