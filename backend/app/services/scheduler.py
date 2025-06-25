import logging
from datetime import datetime, timedelta
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from app.services.job_importer import JobImporter

logger = logging.getLogger(__name__)

class JobScheduler:
    def __init__(self):
        self.scheduler = AsyncIOScheduler()
        self.job_importer = JobImporter()
        
    async def import_jobs_task(self):
        """Scheduled task to import jobs from Remotive"""
        try:
            start_time = datetime.now()
            logger.info("Starting scheduled job import from Remotive...")
            
            result = await self.job_importer.import_jobs_from_remotive()
            
            end_time = datetime.now()
            duration = (end_time - start_time).total_seconds()
            
            logger.info(
                f"Job import completed in {duration:.2f}s - "
                f"Added: {result['added']}, Skipped: {result['skipped']}"
            )
            
            await self._log_import_result(result, duration)
            
        except Exception as e:
            logger.error(f"Job import failed: {str(e)}")
            await self._handle_import_error(e)
    
    async def _log_import_result(self, result: dict, duration: float):
        """Log import results to database for monitoring"""
        try:
            from app.db.mongo import db
            logs_collection = db["import_logs"]
            
            log_entry = {
                "timestamp": datetime.utcnow(),
                "added_jobs": result["added"],
                "skipped_jobs": result["skipped"],
                "duration_seconds": duration,
                "status": "success"
            }
            
            await logs_collection.insert_one(log_entry)
            
        except Exception as e:
            logger.warning(f"Failed to log import result: {e}")
    
    async def _handle_import_error(self, error: Exception):
        """Handle import errors by logging them"""
        try:
            from app.db.mongo import db
            logs_collection = db["import_logs"]
            
            error_log = {
                "timestamp": datetime.utcnow(),
                "status": "error",
                "error_message": str(error),
                "added_jobs": 0,
                "skipped_jobs": 0,
                "duration_seconds": 0
            }
            
            await logs_collection.insert_one(error_log)
            
        except Exception as e:
            logger.warning(f"Failed to log error: {e}")
    
    def start_scheduler(self):
        """Start the job scheduler"""
        try:
            # Schedule job import 4 times a day: 6 AM, 12 PM, 6 PM, 12 AM
            self.scheduler.add_job(
                self.import_jobs_task,
                CronTrigger(hour="6,12,18,0", minute=0),
                id="remotive_job_import",
                replace_existing=True,
                max_instances=1,
                coalesce=True
            )
            
            # Daily cleanup job (remove old logs older than 30 days)
            self.scheduler.add_job(
                self._cleanup_old_logs,
                CronTrigger(hour=1, minute=0),
                id="cleanup_import_logs",
                replace_existing=True
            )
            
            self.scheduler.start()
            logger.info("Job scheduler started - Remotive imports will run 4 times daily")
            
        except Exception as e:
            logger.error(f"Failed to start scheduler: {e}")
    
    def stop_scheduler(self):
        """Stop the job scheduler"""
        if self.scheduler.running:
            self.scheduler.shutdown()
            logger.info("Job scheduler stopped")
    
    async def _cleanup_old_logs(self):
        """Clean up old import logs (keep last 30 days)"""
        try:
            from app.db.mongo import db
            logs_collection = db["import_logs"]
            cutoff_date = datetime.utcnow() - timedelta(days=30)
            
            result = await logs_collection.delete_many({
                "timestamp": {"$lt": cutoff_date}
            })
            
            if result.deleted_count > 0:
                logger.info(f"Cleaned up {result.deleted_count} old import logs")
                
        except Exception as e:
            logger.warning(f"Failed to cleanup old logs: {e}")
    
    def get_next_run_time(self):
        """Get the next scheduled run time"""
        job = self.scheduler.get_job("remotive_job_import")
        return job.next_run_time if job else None

# Global scheduler instance
job_scheduler = JobScheduler()