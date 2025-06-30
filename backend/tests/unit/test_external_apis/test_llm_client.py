# tests/unit/test_external_apis/test_llm_client.py
import pytest
from unittest.mock import AsyncMock, MagicMock, patch
import httpx
import json

from app.services.llm_client import get_llm_response, LLM_URL


class TestLLMClient:
    """Unit tests for LLM Client service"""

    @pytest.mark.asyncio
    async def test_get_llm_response_payload_formatting(self):
        """Test that payload is properly formatted before sending"""
        input_payload = {
            "job_id": 123,  # Should be converted to string
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "A" * 2000,  # Should be truncated to 1000 chars
            "technologies": ["Python"] * 15,  # Should be limited to 10 items
            "user_message": "Test message"
        }
        
        expected_response = {"reply": "Test response"}
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance
            mock_client_instance = AsyncMock()
            mock_response = AsyncMock()
            mock_response.status_code = 200
            mock_response.json.return_value = expected_response
            mock_response.raise_for_status.return_value = None
            
            # Setup the async context manager and post method
            mock_client_instance.post.return_value = mock_response
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            await get_llm_response(input_payload)
            
            # Check that the payload was formatted correctly
            call_args = mock_client_instance.post.call_args
            sent_payload = call_args[1]["json"]
            
            assert sent_payload["job_id"] == "123"  # Converted to string
            assert len(sent_payload["description"]) == 1000  # Truncated
            assert len(sent_payload["technologies"]) == 10  # Limited
            assert sent_payload["user_message"] == "Test message"

    @pytest.mark.asyncio
    async def test_get_llm_response_connection_error(self):
        """Test LLM response with connection error"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance that raises ConnectError
            mock_client_instance = AsyncMock()
            mock_client_instance.post.side_effect = httpx.ConnectError("Connection failed")
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            result = await get_llm_response(payload)
            
            expected_message = "I'm having trouble connecting to the interview service. Please make sure the LLM service is running on port 8001."
            assert result == expected_message

    @pytest.mark.asyncio
    async def test_get_llm_response_timeout_error(self):
        """Test LLM response with timeout error"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance that raises TimeoutException
            mock_client_instance = AsyncMock()
            mock_client_instance.post.side_effect = httpx.TimeoutException("Request timeout")
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            result = await get_llm_response(payload)
            
            expected_message = "I'm thinking a bit slower than usual. Could you please try again?"
            assert result == expected_message

    @pytest.mark.asyncio
    async def test_get_llm_response_request_error(self):
        """Test LLM response with general request error"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance that raises RequestError
            mock_client_instance = AsyncMock()
            mock_client_instance.post.side_effect = httpx.RequestError("Request failed")
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            result = await get_llm_response(payload)
            
            expected_message = "I'm having trouble connecting right now. Please try again in a moment."
            assert result == expected_message

    @pytest.mark.asyncio
    async def test_get_llm_response_http_status_error(self):
        """Test LLM response with HTTP status error"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance that raises HTTPStatusError
            mock_client_instance = AsyncMock()
            mock_response = MagicMock()
            mock_response.status_code = 500
            mock_response.text = "Internal Server Error"
            
            mock_client_instance.post.side_effect = httpx.HTTPStatusError(
                message="HTTP 500",
                request=MagicMock(),
                response=mock_response
            )
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            result = await get_llm_response(payload)
            
            expected_message = "I encountered an unexpected issue. Please try rephrasing your response."
            assert result == expected_message

    @pytest.mark.asyncio
    async def test_get_llm_response_unexpected_error(self):
        """Test LLM response with unexpected error"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance that raises Exception
            mock_client_instance = AsyncMock()
            mock_client_instance.post.side_effect = Exception("Unexpected error")
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            result = await get_llm_response(payload)
            
            expected_message = "I encountered an unexpected issue. Please try rephrasing your response."
            assert result == expected_message

    @pytest.mark.asyncio
    async def test_get_llm_response_invalid_json_response(self):
        """Test LLM response with invalid JSON in response"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance
            mock_client_instance = AsyncMock()
            mock_response = AsyncMock()
            mock_response.status_code = 200
            mock_response.json.side_effect = json.JSONDecodeError("Invalid JSON", "", 0)
            mock_response.raise_for_status.return_value = None
            
            # Setup the async context manager and post method
            mock_client_instance.post.return_value = mock_response
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            result = await get_llm_response(payload)
            
            expected_message = "I encountered an unexpected issue. Please try rephrasing your response."
            assert result == expected_message

    @pytest.mark.asyncio
    async def test_get_llm_response_timeout_configuration(self):
        """Test that timeout is set correctly"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        expected_response = {"reply": "Test response"}
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance
            mock_client_instance = AsyncMock()
            mock_response = AsyncMock()
            mock_response.status_code = 200
            mock_response.json.return_value = expected_response
            mock_response.raise_for_status.return_value = None
            
            # Setup the async context manager and post method
            mock_client_instance.post.return_value = mock_response
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            await get_llm_response(payload)
            
            # Verify that AsyncClient was called with correct timeout
            mock_client.assert_called_once_with(timeout=30.0)

    @pytest.mark.asyncio
    async def test_get_llm_response_large_description_truncation(self):
        """Test that large descriptions are properly truncated"""
        large_description = "A" * 5000  # Much larger than 1000 char limit
        
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": large_description,
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        expected_response = {"reply": "Test response"}
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance
            mock_client_instance = AsyncMock()
            mock_response = AsyncMock()
            mock_response.status_code = 200
            mock_response.json.return_value = expected_response
            mock_response.raise_for_status.return_value = None
            
            # Setup the async context manager and post method
            mock_client_instance.post.return_value = mock_response
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            await get_llm_response(payload)
            
            # Verify description was truncated
            call_args = mock_client_instance.post.call_args
            sent_payload = call_args[1]["json"]
            
            assert len(sent_payload["description"]) == 1000
            assert sent_payload["description"] == "A" * 1000

    @pytest.mark.asyncio
    async def test_get_llm_response_large_technologies_limitation(self):
        """Test that large technology arrays are properly limited"""
        large_tech_list = [f"Technology{i}" for i in range(50)]  # Much larger than 10 item limit
        
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": large_tech_list,
            "user_message": "Test message"
        }
        
        expected_response = {"reply": "Test response"}
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance
            mock_client_instance = AsyncMock()
            mock_response = AsyncMock()
            mock_response.status_code = 200
            mock_response.json.return_value = expected_response
            mock_response.raise_for_status.return_value = None
            
            # Setup the async context manager and post method
            mock_client_instance.post.return_value = mock_response
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            await get_llm_response(payload)
            
            # Verify technologies were limited
            call_args = mock_client_instance.post.call_args
            sent_payload = call_args[1]["json"]
            
            assert len(sent_payload["technologies"]) == 10
            assert sent_payload["technologies"] == [f"Technology{i}" for i in range(10)]

    @pytest.mark.asyncio
    async def test_get_llm_response_custom_url(self):
        """Test LLM response with custom URL from environment"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        expected_response = {"reply": "Test response"}
        
        with patch('app.services.llm_client.LLM_URL', 'http://custom-llm:9000/interview'):
            with patch('httpx.AsyncClient') as mock_client:
                # Create mock client instance
                mock_client_instance = AsyncMock()
                mock_response = AsyncMock()
                mock_response.status_code = 200
                mock_response.json.return_value = expected_response
                mock_response.raise_for_status.return_value = None
                
                # Setup the async context manager and post method
                mock_client_instance.post.return_value = mock_response
                mock_client.return_value.__aenter__.return_value = mock_client_instance
                mock_client.return_value.__aexit__.return_value = None
                
                await get_llm_response(payload)
                
                # Verify custom URL was used
                call_args = mock_client_instance.post.call_args
                assert call_args[0][0] == 'http://custom-llm:9000/interview'


class TestLLMClientIntegration:
    """Integration-style tests for LLM Client"""

    @pytest.mark.asyncio
    async def test_error_recovery_flow(self):
        """Test error recovery in LLM communication"""
        payload = {
            "job_id": "507f1f77bcf86cd799439011",
            "job_title": "Python Developer",
            "company_name": "TechCorp",
            "description": "Job description",
            "technologies": ["Python"],
            "user_message": "Test message"
        }
        
        with patch('httpx.AsyncClient') as mock_client:
            # Create mock client instance that raises TimeoutException
            mock_client_instance = AsyncMock()
            mock_client_instance.post.side_effect = [
                httpx.TimeoutException("Timeout"),
                # Second call would succeed if retried
            ]
            mock_client.return_value.__aenter__.return_value = mock_client_instance
            mock_client.return_value.__aexit__.return_value = None
            
            result = await get_llm_response(payload)
            
            # Should get timeout error message
            assert "slower than usual" in result
            
            # Only one call should have been made (no automatic retry)
            assert mock_client_instance.post.call_count == 1