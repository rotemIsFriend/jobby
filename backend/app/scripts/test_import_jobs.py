import asyncio
import sys
import os

# הוספת הנתיב של 'backend/app' ל-PYTHONPATH אם צריך
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from app.services.job_importer import JobImporter

async def run():
    result = await JobImporter().import_jobs_from_remotive()
    print(f"✅ Import complete: {result['added']} added, {result['skipped']} skipped")

if __name__ == "__main__":
    asyncio.run(run())
