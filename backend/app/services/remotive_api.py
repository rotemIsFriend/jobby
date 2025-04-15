# ==== Imports ====
import httpx
from typing import List, Dict
from datetime import datetime
from dateutil.parser import parse as parse_date  # 🔔 requires installation

# ==== URL ====
REMOTIVE_API_URL = "https://remotive.io/api/remote-jobs"

class RemotiveService:

    @staticmethod
    def map_remotive_to_job(remotive_job: Dict) -> Dict:
        return {
            "external_id": str(remotive_job.get("id")),
            "title": remotive_job.get("title"),
            "description": remotive_job.get("description"),
            "company_name": remotive_job.get("company_name"),
            "location": remotive_job.get("candidate_required_location", "Remote"),
            "experience_level": "Not Specified",
            "technologies": remotive_job.get("tags", []),
            "created_at": parse_date(remotive_job.get("publication_date")) if remotive_job.get("publication_date") else datetime.utcnow()
        }

    @staticmethod
    async def fetch_jobs() -> List[Dict]:
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(REMOTIVE_API_URL)
                response.raise_for_status()

            data = response.json()
            raw_jobs = data.get("jobs", [])
            return [RemotiveService.map_remotive_to_job(job) for job in raw_jobs]

        except Exception as e:
            print(f"Remotive API fetch failed: {e}")
            return []
