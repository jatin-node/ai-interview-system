from fastapi import APIRouter, Depends, HTTPException, status
from typing import Optional, Dict, Any
from bson.objectid import ObjectId
from database import get_db, INTERVIEW_SESSIONS_COLLECTION
from auth import decode_access_token

router = APIRouter(prefix="/interviews", tags=["interviews"])


def get_token_from_header(authorization: Optional[str] = None) -> str:
    """Extract bearer token from Authorization header"""
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid auth header")
    return parts[1]


def require_user(token: str = Depends(get_token_from_header)) -> Dict[str, Any]:
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    return payload


@router.get("/dashboard")
async def dashboard(user: Dict[str, Any] = Depends(require_user)):
    db = get_db()
    user_id = user.get("sub")
    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user id")

    cursor = db[INTERVIEW_SESSIONS_COLLECTION].find({"user_id": oid})
    sessions = list(cursor)
    total = len(sessions)

    average = 0.0
    last_score = None
    recent = []

    if total > 0:
        # compute scores
        scores = [s.get("score", 0) for s in sessions]
        average = sum(scores) / total
        # sort by created_at desc
        sessions.sort(key=lambda x: x.get("created_at"), reverse=True)
        last_score = sessions[0].get("score")
        # build recent list
        for s in sessions[:5]:
            recent.append({
                "session_id": str(s.get("_id")),
                "role": s.get("role"),
                "score": s.get("score"),
                "created_at": s.get("created_at"),
            })

    return {
        "total_interviews": total,
        "average_score": average,
        "last_score": last_score,
        "recent_interviews": recent,
    }


@router.post("/start")
async def start_interview(
    payload: Dict[str, Any],
    user: Dict[str, Any] = Depends(require_user),
):
    """Create a new interview session for the user."""
    role = payload.get("role")
    difficulty = payload.get("difficulty")
    count = payload.get("question_count")

    if not role or not difficulty or not isinstance(count, int):
        raise HTTPException(status_code=400, detail="Missing or invalid parameters")

    # simple static bank
    BANK = {
        "Software Engineer": {
            "Easy": [
                "What is a linked list?",
                "Explain the difference between a stack and a queue.",
                "What is a REST API?",
            ],
            "Medium": [
                "How does garbage collection work in Python?",
                "Describe the process of normalizing a database.",
                "Explain the CAP theorem.",
            ],
            "Hard": [
                "How would you design a scalable notification system?",
                "Discuss the trade-offs between horizontal and vertical scaling.",
                "Explain how you would debug a memory leak in a production service.",
            ],
        },
        "Data Scientist": {
            "Easy": [
                "What is overfitting?",
                "Explain the difference between classification and regression.",
                "What is a confusion matrix?",
            ],
            "Medium": [
                "How does gradient descent work?",
                "Describe K-means clustering.",
                "What is regularization and why is it useful?",
            ],
            "Hard": [
                "Explain the bias-variance trade-off.",
                "How would you handle imbalanced classes in a dataset?",
                "Discuss the advantages of deep learning over traditional methods.",
            ],
        },
        "ML Engineer": {
            "Easy": [
                "What is a training set and a test set?",
                "Explain what precision and recall are.",
                "What is feature engineering?",
            ],
            "Medium": [
                "Describe how you would deploy a model to production.",
                "What are embeddings?",
                "Explain the concept of transfer learning.",
            ],
            "Hard": [
                "How do you monitor model drift in production?",
                "Discuss the steps in building a recommendation system.",
                "Explain the differences between batch and online learning.",
            ],
        },
    }

    questions_list = BANK.get(role, {}).get(difficulty, [])
    if not questions_list:
        raise HTTPException(status_code=400, detail="No questions for specified role/difficulty")

    selected = questions_list[:count]

    questions = []
    for idx, q in enumerate(selected, start=1):
        questions.append({
            "question_number": idx,
            "question_text": q,
            "score": 0,
            "created_at": None,
        })

    db = get_db()
    try:
        oid = ObjectId(user.get("sub"))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user id")

    from datetime import datetime
    session_doc = {
        "user_id": oid,
        "role": role,
        "difficulty": difficulty,
        "total_questions": count,
        "questions": questions,
        "score": 0,
        "created_at": datetime.now(),
    }
    res = db[INTERVIEW_SESSIONS_COLLECTION].insert_one(session_doc)
    return {"session_id": str(res.inserted_id)}
