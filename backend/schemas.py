from datetime import datetime
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List


class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class AuthResponse(BaseModel):
    success: bool
    message: Optional[str] = None
    access_token: Optional[str] = None
    token_type: Optional[str] = None
    user: Optional[UserResponse] = None


class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    code: Optional[str] = None


class StartInterviewRequest(BaseModel):
    role: str
    difficulty: str
    question_count: int
    difficulty_score: Optional[int] = None
    mode: str = "standard"


class RecentInterview(BaseModel):
    id: str
    role: str
    score: Optional[float] = None


class DashboardResponse(BaseModel):
    total_interviews: int
    average_score: float
    last_score: Optional[float] = None
    recent_interviews: List[RecentInterview]