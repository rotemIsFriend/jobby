from typing import List, Dict
from app.db.mongo import db
from app.services.external.remotive_api import RemotiveService

class JobImporter:
    def __init__(self):
        self.collection = db["jobs"]

    async def import_jobs_from_remotive(self) -> Dict[str, int]:
        added = 0
        skipped = 0

        jobs = await RemotiveService.fetch_jobs()

        for job in jobs:
            exists = await self.collection.find_one({"external_id": job["external_id"]})
            if exists:
                skipped += 1
                continue

            await self.collection.insert_one(job)
            added += 1

        return {"added": added, "skipped": skipped}
