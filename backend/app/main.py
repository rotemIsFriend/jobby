from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.routers import auth, users, jobs, favorites, dashboard, interview_chat
from app.services.scheduler import job_scheduler

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle application startup and shutdown"""
    # Startup
    logger.info("🚀 Starting Jobby application...")
    
    # Start the job scheduler
    job_scheduler.start_scheduler()
    
    # Optional: Run initial import on startup (uncomment if you want this)
    try:
        logger.info("🔄 Running initial job import on startup...")
        await job_scheduler.import_jobs_task()
    except Exception as e:
        logger.warning(f"Initial job import failed: {e}")
    
    yield
    
    # Shutdown
    logger.info("🛑 Shutting down Jobby application...")
    job_scheduler.stop_scheduler()

# Create FastAPI app with lifespan
app = FastAPI(
    title="Jobby - Remote Job Platform",
    description="A platform for remote job matching with automated job imports",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(jobs.router, tags=["Jobs"])
app.include_router(favorites.router, tags=["Favorites"])
app.include_router(dashboard.router, tags=["Dashboard"])
app.include_router(interview_chat.router, prefix="", tags=["Interview"])

@app.get("/")
async def root():
    return {
        "message": "Jobby API is running", 
        "scheduler_active": job_scheduler.scheduler.running,
        "next_import": job_scheduler.get_next_run_time().isoformat() if job_scheduler.get_next_run_time() else None
    }

@app.get("/health")
async def health_check():
    """Health check endpoint with scheduler status"""
    next_run = job_scheduler.get_next_run_time()
    
    return {
        "status": "healthy",
        "scheduler_running": job_scheduler.scheduler.running,
        "next_import": next_run.isoformat() if next_run else None,
        "message": "Automatic job imports running 4 times daily"
    }