import httpx
from typing import List, Dict
from datetime import datetime
from bs4 import BeautifulSoup  
from dateutil.parser import parse as parse_date
import logging

logger = logging.getLogger(__name__)

REMOTIVE_API_URL = "https://remotive.com/api/remote-jobs"

class RemotiveService:

    @staticmethod
    def map_remotive_to_job(remotive_job: Dict) -> Dict:
        """Map Remotive API job data to our internal job format"""
        raw_description = remotive_job.get("description", "")
        clean_description = RemotiveService.clean_description_html(raw_description)

        combined_text = " ".join([
            remotive_job.get("title", ""),
            " ".join(remotive_job.get("tags", [])),
            clean_description
        ])
        experience_level = RemotiveService.infer_experience_level(combined_text)

        return {
            "external_id": str(remotive_job.get("id")),
            "title": remotive_job.get("title"),
            "description": clean_description,
            "company_name": remotive_job.get("company_name"),
            "location": remotive_job.get("candidate_required_location", "Remote"),
            "experience_level": experience_level,
            "technologies": remotive_job.get("tags", []),
            "created_at": parse_date(remotive_job.get("publication_date")) if remotive_job.get("publication_date") else datetime.utcnow()
        }

    @staticmethod
    async def fetch_jobs() -> List[Dict]:
        """Fetch jobs from Remotive API"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(REMOTIVE_API_URL)
                response.raise_for_status()

            data = response.json()
            raw_jobs = data.get("jobs", [])
            jobs = []

            for job in raw_jobs:
                if not all([
                    job.get("title"),
                    job.get("company_name"),
                    job.get("candidate_required_location"),
                    job.get("description")
                ]):
                    continue
                jobs.append(RemotiveService.map_remotive_to_job(job))

            logger.info(f"Successfully fetched {len(jobs)} valid jobs from Remotive API")
            return jobs

        except Exception as e:
            logger.error(f"Remotive API fetch failed: {e}")
            return []

    @staticmethod
    def infer_experience_level(text: str) -> str:
        """Infer experience level from job text"""
        text = text.lower()

        if any(word in text for word in ["senior", "lead", "principal"]):
            return "Senior"
        elif any(word in text for word in ["mid-level", "midlevel", "intermediate"]):
            return "Mid"
        elif any(word in text for word in ["junior", "entry level", "entry-level"]):
            return "Junior"
        else:
            return "Not Specified"

    @staticmethod
    def clean_description_html(html: str) -> str:
        """Clean HTML from job description"""
        soup = BeautifulSoup(html, "html.parser")
        paragraphs = [p.get_text(strip=True) for p in soup.find_all("p") if p.get_text(strip=True)]

        if not paragraphs:
            return soup.get_text(separator="\n", strip=True)

        return "\n\n".join(paragraphs)