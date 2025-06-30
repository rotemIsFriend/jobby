# tests/unit/test_external_apis/test_remotive_api.py
import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime
import httpx

from app.services.remotive_api import RemotiveService


class TestRemotiveService:
    """Unit tests for RemotiveService external API integration"""

    def test_map_remotive_to_job_minimal_data(self):
        """Test mapping minimal Remotive job data"""
        remotive_job = {
            "id": 67890,
            "title": "Developer",
            "company_name": "StartupCorp",
            "candidate_required_location": "New York",
            "description": "Simple job description",
            "tags": [],
            "publication_date": None
        }
        
        result = RemotiveService.map_remotive_to_job(remotive_job)
        
        assert result["external_id"] == "67890"
        assert result["title"] == "Developer"
        assert result["company_name"] == "StartupCorp"
        assert result["location"] == "New York"
        assert result["technologies"] == []
        assert result["description"] == "Simple job description"
        assert result["experience_level"] == "Not Specified"
        assert isinstance(result["created_at"], datetime)

    def test_map_remotive_to_job_missing_location(self):
        """Test mapping job with missing location defaults to Remote"""
        remotive_job = {
            "id": 11111,
            "title": "Remote Developer",
            "company_name": "RemoteCorp",
            "description": "Remote position",
            "tags": ["JavaScript"]
        }
        
        result = RemotiveService.map_remotive_to_job(remotive_job)
        
        assert result["location"] == "Remote"  # Default value

    def test_clean_description_html_with_paragraphs(self):
        """Test HTML cleaning with paragraph tags"""
        html = "<p>First paragraph with content.</p><p>Second paragraph here.</p><p></p>"
        
        result = RemotiveService.clean_description_html(html)
        
        assert result == "First paragraph with content.\n\nSecond paragraph here."
        assert "<p>" not in result
        assert "</p>" not in result

    def test_clean_description_html_empty(self):
        """Test HTML cleaning with empty content"""
        html = "<p></p><div></div>"
        
        result = RemotiveService.clean_description_html(html)
        
        assert result == ""

    def test_infer_experience_level_senior(self):
        """Test inferring senior experience level"""
        texts = [
            "Senior Python Developer position",
            "Looking for a Lead Software Engineer",
            "Principal Engineer role available"
        ]
        
        for text in texts:
            result = RemotiveService.infer_experience_level(text)
            assert result == "Senior"

    def test_infer_experience_level_mid(self):
        """Test inferring mid-level experience"""
        texts = [
            "Mid-level developer wanted",
            "Midlevel software engineer",
            "Intermediate position available"
        ]
        
        for text in texts:
            result = RemotiveService.infer_experience_level(text)
            assert result == "Mid"

    def test_infer_experience_level_junior(self):
        """Test inferring junior experience level"""
        texts = [
            "Junior developer position",
            "Entry level software engineer",
            "Entry-level programming role"
        ]
        
        for text in texts:
            result = RemotiveService.infer_experience_level(text)
            assert result == "Junior"

    def test_infer_experience_level_not_specified(self):
        """Test inferring experience level when not specified"""
        texts = [
            "Software Developer",
            "Great opportunity for developers",
            "Join our engineering team"
        ]
        
        for text in texts:
            result = RemotiveService.infer_experience_level(text)
            assert result == "Not Specified"

    def test_infer_experience_level_case_insensitive(self):
        """Test that experience level inference is case insensitive"""
        texts = [
            "SENIOR developer",
            "Lead ENGINEER",
            "junior programmer"
        ]
        
        results = [RemotiveService.infer_experience_level(text) for text in texts]
        assert results == ["Senior", "Senior", "Junior"]

    @pytest.mark.asyncio
    async def test_fetch_jobs_empty_response(self):
        """Test fetching jobs with empty response"""
        mock_jobs_response = {"jobs": []}
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_response = AsyncMock()
            mock_response.json.return_value = mock_jobs_response
            mock_response.raise_for_status.return_value = None
            
            mock_client.return_value.__aenter__.return_value.get.return_value = mock_response
            
            result = await RemotiveService.fetch_jobs()
            
            assert result == []

    @pytest.mark.asyncio
    async def test_fetch_jobs_http_error(self):
        """Test fetching jobs when HTTP error occurs"""
        with patch('httpx.AsyncClient') as mock_client:
            mock_client.return_value.__aenter__.return_value.get.side_effect = httpx.HTTPStatusError(
                message="HTTP 500",
                request=MagicMock(),
                response=MagicMock()
            )
            
            result = await RemotiveService.fetch_jobs()
            
            assert result == []

    @pytest.mark.asyncio
    async def test_fetch_jobs_timeout_error(self):
        """Test fetching jobs when timeout occurs"""
        with patch('httpx.AsyncClient') as mock_client:
            mock_client.return_value.__aenter__.return_value.get.side_effect = httpx.TimeoutException(
                message="Request timeout"
            )
            
            result = await RemotiveService.fetch_jobs()
            
            assert result == []

    @pytest.mark.asyncio
    async def test_fetch_jobs_connection_error(self):
        """Test fetching jobs when connection error occurs"""
        with patch('httpx.AsyncClient') as mock_client:
            mock_client.return_value.__aenter__.return_value.get.side_effect = httpx.ConnectError(
                message="Connection failed"
            )
            
            result = await RemotiveService.fetch_jobs()
            
            assert result == []

    @pytest.mark.asyncio
    async def test_fetch_jobs_invalid_json(self):
        """Test fetching jobs when response has invalid JSON"""
        with patch('httpx.AsyncClient') as mock_client:
            mock_response = AsyncMock()
            mock_response.json.side_effect = ValueError("Invalid JSON")
            mock_response.raise_for_status.return_value = None
            
            mock_client.return_value.__aenter__.return_value.get.return_value = mock_response
            
            result = await RemotiveService.fetch_jobs()
            
            assert result == []

    @pytest.mark.asyncio
    async def test_fetch_jobs_missing_jobs_key(self):
        """Test fetching jobs when response missing 'jobs' key"""
        mock_response_data = {"data": [], "status": "success"}  # Wrong structure
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_response = AsyncMock()
            mock_response.json.return_value = mock_response_data
            mock_response.raise_for_status.return_value = None
            
            mock_client.return_value.__aenter__.return_value.get.return_value = mock_response
            
            result = await RemotiveService.fetch_jobs()
            
            assert result == []

    def test_clean_description_html_with_special_characters(self):
        """Test HTML cleaning with special characters and entities"""
        html = "<p>We offer competitive salary &amp; benefits!</p><p>Location: Düsseldorf, Germany 🇩🇪</p>"
        
        result = RemotiveService.clean_description_html(html)
        
        assert "We offer competitive salary & benefits!" in result
        assert "Location: Düsseldorf, Germany 🇩🇪" in result
        assert "&amp;" not in result

    def test_infer_experience_level_with_multiple_indicators(self):
        """Test experience level inference with multiple indicators in text"""
        text = "We are looking for a Senior Lead Principal Engineer"
        
        result = RemotiveService.infer_experience_level(text)
        
        # Should pick up the first match (Senior)
        assert result == "Senior"