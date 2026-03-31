from fastapi import Depends, HTTPException, status, Header
from typing import Optional, Dict, Any
from auth import decode_access_token


def get_token_from_header(authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)
    return parts[1]


def require_user(token: str = Depends(get_token_from_header)) -> Dict[str, Any]:
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)
    return payload