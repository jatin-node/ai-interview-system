from fastapi import APIRouter, HTTPException, status, Depends
from typing import Optional
from bson.objectid import ObjectId
from datetime import datetime, timezone

from database import get_db, USERS_COLLECTION
from schemas import UserCreate, UserLogin, AuthResponse, UserResponse
from auth import hash_password, verify_password, create_access_token, decode_access_token
from models import UserModel

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=AuthResponse)
async def register(user_data: UserCreate):
    db = get_db()

    existing_user = db[USERS_COLLECTION].find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    hashed_password = hash_password(user_data.password)
    user_doc = UserModel.create_user_document(
        name=user_data.name,
        email=user_data.email,
        password_hash=hashed_password,
    )

    result = db[USERS_COLLECTION].insert_one(user_doc)

    return AuthResponse(
        success=True,
        message="User registered successfully",
        user=UserResponse(
            id=str(result.inserted_id),
            name=user_data.name,
            email=user_data.email,
            created_at=user_doc["created_at"],
        ),
    )

@router.post("/login", response_model=AuthResponse)
async def login(credentials: UserLogin):
    db = get_db()
    user = db[USERS_COLLECTION].find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    db[USERS_COLLECTION].update_one(
        {"_id": user["_id"]},
        {"$set": {"last_login": datetime.now(timezone.utc)}},
    )
    token_data = {"sub": str(user["_id"]), "email": user["email"], "name": user["name"]}
    access_token = create_access_token(data=token_data)
    return AuthResponse(
        success=True,
        message="Login successful",
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(
            id=str(user["_id"]),
            name=user["name"],
            email=user["email"],
            created_at=user["created_at"],
        ),
    )

@router.post("/logout")
async def logout():
    return {"success": True, "message": "Logout successful"}

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(token: Optional[str] = None):
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    db = get_db()
    user = db[USERS_COLLECTION].find_one({"_id": ObjectId(payload["sub"])})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return UserResponse(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        created_at=user["created_at"],
    )
