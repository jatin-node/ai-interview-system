from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
from typing import Optional
import os

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "ai_interview_system")

client: Optional[MongoClient] = None
db = None


def connect_to_db():
    global client, db
    try:
        client = MongoClient(MONGODB_URL, serverSelectionTimeoutMS=5000)
        client.admin.command('ismaster')
        db = client[DATABASE_NAME]
        print(f"✓ Connected to MongoDB: {DATABASE_NAME}")
        return db
    except (ConnectionFailure, ServerSelectionTimeoutError) as e:
        print(f"✗ Failed to connect to MongoDB: {e}")
        raise


def close_db():
    global client
    if client:
        client.close()
        print("✓ MongoDB connection closed")


def get_db():
    return db


def get_client():
    return client


USERS_COLLECTION = "users"
RESUMES_COLLECTION = "resumes"
INTERVIEW_SESSIONS_COLLECTION = "interview_sessions"


def init_indexes():
    db = get_db()
    if db is not None:
        db[USERS_COLLECTION].create_index("email", unique=True)
        db[INTERVIEW_SESSIONS_COLLECTION].create_index("user_id")
        db[INTERVIEW_SESSIONS_COLLECTION].create_index("created_at")
        db[RESUMES_COLLECTION].create_index("user_id")
        db[RESUMES_COLLECTION].create_index("is_active")
        print("✓ Database indexes created")