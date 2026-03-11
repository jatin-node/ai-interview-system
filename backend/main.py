import sys
import os
from pathlib import Path
from contextlib import asynccontextmanager

# Add backend directory to Python path for imports to work
sys.path.insert(0, str(Path(__file__).parent))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import connect_to_db, close_db, init_indexes, get_db
from routers import auth as auth_router
from routers import interview as interview_router

# CORS middleware configuration
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost",
    "http://127.0.0.1",
]


# Lifespan event handler for startup/shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle startup and shutdown events using modern lifespan approach"""
    # Startup
    connect_to_db()
    init_indexes()
    print("✓ Application started")
    yield
    # Shutdown
    close_db()
    print("✓ Application shutdown")


# Initialize FastAPI app with lifespan
app = FastAPI(
    title="AI Interview System API",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include routers
app.include_router(auth_router.router)
app.include_router(interview_router.router)


# Root & health endpoints
@app.get("/")
async def root():
    return {"message": "AI Interview System API", "version": "1.0.0", "status": "running"}

@app.get("/health")
async def health_check():
    """Health check endpoint to verify API and database connectivity"""
    db = get_db()
    try:
        if db is None:
            raise Exception("Database not initialized")
        db.admin.command('ismaster')
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection error: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    # Pass app as string "main:app" to enable reload and workers
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
