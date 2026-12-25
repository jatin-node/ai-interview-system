import sys
import os
from pathlib import Path
from contextlib import asynccontextmanager
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

sys.path.insert(0, str(Path(__file__).parent))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import connect_to_db, close_db, init_indexes, get_db, get_client
from routers import auth as auth_router
from routers import interview as interview_router
from routers import resume as resume_router

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost",
    "http://127.0.0.1",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    connect_to_db()
    init_indexes()
    print("✓ Application started")
    yield
    close_db()
    print("✓ Application shutdown")


app = FastAPI(
    title="AI Interview System API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(interview_router.router)
app.include_router(resume_router.router)



@app.get("/")
async def root():
    return {"message": "AI Interview System API", "version": "1.0.0", "status": "running"}


@app.get("/health")
async def health_check():
    try:
        cli = get_client()
        if cli is None:
            raise Exception("Not connected")
        cli.admin.command('ismaster')
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)