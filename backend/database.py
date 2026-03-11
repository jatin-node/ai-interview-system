from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
from typing import Optional
import os

# MongoDB Connection Settings
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "ai_interview_system")

# Global MongoDB client
client: Optional[MongoClient] = None
db = None


def connect_to_db():
    """Connect to MongoDB database"""
    global client, db
    try:
        client = MongoClient(MONGODB_URL, serverSelectionTimeoutMS=5000)
        # Test the connection
        client.admin.command('ismaster')
        db = client[DATABASE_NAME]
        print(f"✓ Connected to MongoDB: {DATABASE_NAME}")
        return db
    except (ConnectionFailure, ServerSelectionTimeoutError) as e:
        print(f"✗ Failed to connect to MongoDB: {e}")
        raise


def close_db():
    """Close MongoDB connection"""
    global client
    if client:
        client.close()
        print("✓ MongoDB connection closed")


def get_db():
    """Get database instance"""
    return db


# Collection names
USERS_COLLECTION = "users"
INTERVIEW_SESSIONS_COLLECTION = "interview_sessions"


def init_indexes():
    """Initialize database indexes"""
    db = get_db()
    if db is not None:
        # Create unique index on email
        db[USERS_COLLECTION].create_index("email", unique=True)
        # sessions/interviews indexing for efficient queries
        db[INTERVIEW_SESSIONS_COLLECTION].create_index("user_id")
        db[INTERVIEW_SESSIONS_COLLECTION].create_index("created_at")
        print("✓ Database indexes created")
