# tests/unit/test_models/test_user_model.py
import pytest
from pydantic import ValidationError
from app.models.user import UserCreate, UserLogin, UserUpdate


class TestUserCreate:
    """Unit tests for UserCreate model"""
    
    def test_valid_user_create(self):
        """Test creating a valid user"""
        user = UserCreate(
            full_name="John Doe",
            username="johndoe",
            email="john@example.com",
            password="password123"
        )
        assert user.full_name == "John Doe"
        assert user.username == "johndoe"
        assert user.email == "john@example.com"
        assert user.password == "password123"
        assert user.favorite_jobs == []

    def test_user_create_with_favorites(self):
        """Test creating user with favorite jobs"""
        job_ids = ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
        user = UserCreate(
            full_name="John Doe",
            username="johndoe",
            email="john@example.com",
            password="password123",
            favorite_jobs=job_ids
        )
        assert user.favorite_jobs == job_ids

    def test_username_normalization(self):
        """Test that username gets normalized to lowercase"""
        user = UserCreate(
            full_name="John Doe",
            username="JohnDoe",
            email="john@example.com",
            password="password123"
        )
        assert user.username == "johndoe"

    def test_username_valid_characters(self):
        """Test valid username with underscores and hyphens"""
        user = UserCreate(
            full_name="John Doe",
            username="john_doe-123",
            email="john@example.com",
            password="password123"
        )
        assert user.username == "john_doe-123"

    def test_username_invalid_characters(self):
        """Test username validation fails with invalid characters"""
        with pytest.raises(ValidationError) as exc_info:
            UserCreate(
                full_name="John Doe",
                username="john@doe",
                email="john@example.com",
                password="password123"
            )
        assert "Username can only contain letters, numbers, hyphens, and underscores" in str(exc_info.value)

    def test_username_too_short(self):
        """Test username validation fails when too short"""
        with pytest.raises(ValidationError):
            UserCreate(
                full_name="John Doe",
                username="jo",
                email="john@example.com",
                password="password123"
            )

    def test_username_too_long(self):
        """Test username validation fails when too long"""
        with pytest.raises(ValidationError):
            UserCreate(
                full_name="John Doe",
                username="a" * 31,  # 31 characters, max is 30
                email="john@example.com",
                password="password123"
            )

    def test_email_validation(self):
        """Test email validation"""
        # Valid email
        user = UserCreate(
            full_name="John Doe",
            username="johndoe",
            email="john@example.com",
            password="password123"
        )
        assert user.email == "john@example.com"

        # Invalid email
        with pytest.raises(ValidationError):
            UserCreate(
                full_name="John Doe",
                username="johndoe",
                email="invalid-email",
                password="password123"
            )

    def test_password_validation(self):
        """Test password validation"""
        # Valid password
        user = UserCreate(
            full_name="John Doe",
            username="johndoe",
            email="john@example.com",
            password="password123"
        )
        assert user.password == "password123"

        # Too short password
        with pytest.raises(ValidationError):
            UserCreate(
                full_name="John Doe",
                username="johndoe",
                email="john@example.com",
                password="12345"  # Only 5 characters, min is 6
            )


class TestUserLogin:
    """Unit tests for UserLogin model"""
    
    def test_valid_user_login(self):
        """Test valid user login"""
        login = UserLogin(
            email="john@example.com",
            password="password123"
        )
        assert login.email == "john@example.com"
        assert login.password == "password123"

    def test_invalid_email_login(self):
        """Test login with invalid email"""
        with pytest.raises(ValidationError):
            UserLogin(
                email="invalid-email",
                password="password123"
            )

    def test_missing_fields_login(self):
        """Test login with missing fields"""
        with pytest.raises(ValidationError):
            UserLogin(email="john@example.com")  # Missing password

        with pytest.raises(ValidationError):
            UserLogin(password="password123")  # Missing email


class TestUserUpdate:
    """Unit tests for UserUpdate model"""
    
    def test_partial_update(self):
        """Test partial user update"""
        update = UserUpdate(username="newusername")
        assert update.username == "newusername"
        assert update.email is None
        assert update.full_name is None
        assert update.password is None

    def test_full_update(self):
        """Test full user update"""
        update = UserUpdate(
            username="newusername",
            email="new@example.com",
            full_name="New Name",
            password="newpassword123"
        )
        assert update.username == "newusername"
        assert update.email == "new@example.com"
        assert update.full_name == "New Name"
        assert update.password == "newpassword123"

    def test_username_validation_update(self):
        """Test username validation in update"""
        # Valid username
        update = UserUpdate(username="valid_username-123")
        assert update.username == "valid_username-123"

        # Invalid username
        with pytest.raises(ValidationError) as exc_info:
            UserUpdate(username="invalid@username")
        assert "Username can only contain letters, numbers, hyphens, and underscores" in str(exc_info.value)

    def test_username_normalization_update(self):
        """Test username gets normalized to lowercase in update"""
        update = UserUpdate(username="NewUsername")
        assert update.username == "newusername"

    def test_email_validation_update(self):
        """Test email validation in update"""
        # Valid email
        update = UserUpdate(email="new@example.com")
        assert update.email == "new@example.com"

        # Invalid email
        with pytest.raises(ValidationError):
            UserUpdate(email="invalid-email")

    def test_password_validation_update(self):
        """Test password validation in update"""
        # Valid password
        update = UserUpdate(password="newpassword123")
        assert update.password == "newpassword123"

        # Too short password
        with pytest.raises(ValidationError):
            UserUpdate(password="12345")  # Only 5 characters, min is 6

    def test_empty_update(self):
        """Test empty update object"""
        update = UserUpdate()
        assert update.username is None
        assert update.email is None
        assert update.full_name is None
        assert update.password is None
        assert update.favorite_jobs is None

    def test_favorite_jobs_update(self):
        """Test updating favorite jobs"""
        job_ids = ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
        update = UserUpdate(favorite_jobs=job_ids)
        assert update.favorite_jobs == job_ids

        # Empty favorite jobs
        update = UserUpdate(favorite_jobs=[])
        assert update.favorite_jobs == []


class TestUserModelEdgeCases:
    """Test edge cases and boundary conditions"""
    
    def test_unicode_characters(self):
        """Test unicode characters in names"""
        user = UserCreate(
            full_name="José María",
            username="jose_maria",
            email="jose@example.com",
            password="password123"
        )
        assert user.full_name == "José María"

    def test_maximum_length_fields(self):
        """Test fields at maximum allowed length"""
        user = UserCreate(
            full_name="a" * 50,  # Maximum length
            username="a" * 30,   # Maximum length
            email="test@example.com",
            password="password123"
        )
        assert len(user.full_name) == 50
        assert len(user.username) == 30