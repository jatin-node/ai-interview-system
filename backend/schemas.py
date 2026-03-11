from datetime import datetime
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict


# Request/Response Models
class UserCreate(BaseModel):
    """Model for user registration"""
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    """Model for user login"""
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Model for user response"""
    id: str
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Model for token response"""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class AuthResponse(BaseModel):
    """Model for auth response"""
    success: bool
    message: Optional[str] = None
    access_token: Optional[str] = None
    token_type: Optional[str] = None
    user: Optional[UserResponse] = None


class ErrorResponse(BaseModel):
    """Model for error response"""
    success: bool = False
    message: str
    code: Optional[str] = None


# dashboard response
class DashboardResponse(BaseModel):
    total_interviews: int
    average_score: float
    last_score: Optional[float]
    # each interview will contain strings (ids, role) and maybe score
    recent_interviews: List[Dict[str, Optional[str]]]
