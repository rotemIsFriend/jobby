import asyncio
from app.services.job_importer import JobImporter

# This script is used to test the job import functionality from Remotive.
async def run():
    result = await JobImporter().import_jobs_from_remotive()
    print(f"Import complete: {result['added']} added, {result['skipped']} skipped")

asyncio.run(run())
