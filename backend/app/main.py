from fastapi import FastAPI
from app.routers import auth, jobs, users, favorites, dashboard

app = FastAPI()

app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(users.router)
app.include_router(favorites.router)
app.include_router(dashboard.router)

@app.get("/")
async def read_root():
    return {"message": "Welcome to the Jobby Portal API!"}