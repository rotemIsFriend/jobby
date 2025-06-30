# tests/__init__.py
"""
Jobby Backend Test Suite

This package contains comprehensive tests for the Jobby backend API.

Test Structure:
- unit/: Fast, isolated unit tests
- integration/: Database and service integration tests  
- api/: End-to-end API tests
- fixtures/: Test data factories and fixtures
- helpers/: Test utilities and mocking helpers
"""

# Import fixtures from the fixtures subfolder
try:
    from .fixtures.user_fixtures import (
        UserFactory,
        UserCreateFactory, 
        UserLoginFactory,
        UserUpdateFactory,
        get_test_user_data,
        get_test_user_create_data,
        get_test_user_login_data
    )

    from .fixtures.job_fixtures import (
        JobFactory,
        RemoteJobFactory,
        RecentJobFactory,
        ReactJobFactory,
        PythonJobFactory,
        get_test_job_data,
        get_test_job_list,
        get_remotive_api_response
    )
    
    FIXTURES_AVAILABLE = True
except ImportError:
    FIXTURES_AVAILABLE = False

# Import helpers from the helpers subfolder
try:
    from .helpers.auth_helpers import (
        create_test_user,
        login_test_user,
        create_test_token,
        get_auth_headers,
        create_multiple_test_users,
        AuthTestMixin
    )

    from .helpers.test_database import (
        insert_test_user,
        insert_test_job,
        insert_multiple_test_jobs,
        add_job_to_user_favorites,
        remove_job_from_user_favorites,
        setup_test_scenario_user_with_jobs,
        DatabaseTestMixin
    )

    from .helpers.mock_services import (
        MockOpenAIService,
        MockRemotiveAPI,
        MockLLMService,
        MockScheduler,
        mock_remotive_api_success,
        mock_remotive_api_failure,
        setup_httpx_mock_for_llm,
        create_mock_motor_collection,
        create_mock_motor_database
    )
    
    HELPERS_AVAILABLE = True
except ImportError:
    HELPERS_AVAILABLE = False

# Only include items in __all__ if they were successfully imported
__all__ = []

if FIXTURES_AVAILABLE:
    __all__.extend([
        # User fixtures
        "UserFactory",
        "UserCreateFactory", 
        "UserLoginFactory",
        "UserUpdateFactory",
        "get_test_user_data",
        "get_test_user_create_data",
        "get_test_user_login_data",
        
        # Job fixtures
        "JobFactory",
        "RemoteJobFactory", 
        "RecentJobFactory",
        "ReactJobFactory",
        "PythonJobFactory",
        "get_test_job_data",
        "get_test_job_list",
        "get_remotive_api_response"
    ])

if HELPERS_AVAILABLE:
    __all__.extend([
        # Auth helpers
        "create_test_user",
        "login_test_user", 
        "create_test_token",
        "get_auth_headers",
        "create_multiple_test_users",
        "AuthTestMixin",
        
        # Database helpers
        "insert_test_user",
        "insert_test_job",
        "insert_multiple_test_jobs", 
        "add_job_to_user_favorites",
        "remove_job_from_user_favorites",
        "setup_test_scenario_user_with_jobs",
        "DatabaseTestMixin",
        
        # Mock services
        "MockOpenAIService",
        "MockRemotiveAPI",
        "MockLLMService", 
        "MockScheduler",
        "mock_remotive_api_success",
        "mock_remotive_api_failure",
        "setup_httpx_mock_for_llm",
        "create_mock_motor_collection",
        "create_mock_motor_database"
    ])

# Package documentation for submodules
__doc__ += """

Subpackages:
- tests.unit: Unit tests for isolated component testing
- tests.integration: Integration tests with database and external services
- tests.api: End-to-end API tests
- tests.fixtures: Test data factories and fixtures
- tests.helpers: Test utilities and mocking helpers
"""