from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, users, jobs, favorites, dashboard, interview_chat
from app.services.job_importer import JobImporter

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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



""" # Import jobs automatically on server startup
@app.on_event("startup")
async def import_jobs_once_on_startup():
    importer = JobImporter()
    result = await importer.import_jobs_from_remotive()
    print(f"\n✅ Jobs import completed: {result['added']} added, {result['skipped']} skipped\n") """
