from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks

from typing import Dict, Any
from bson.objectid import ObjectId
from bson.errors import InvalidId
from datetime import datetime, timezone
from pydantic import BaseModel

from database import get_db, INTERVIEW_SESSIONS_COLLECTION
from dependencies import require_user
from schemas import StartInterviewRequest
from services.gemini_service import generate_questions
from services.evaluation_service import evaluate_answers

router = APIRouter(prefix="/interviews", tags=["interviews"])


class SaveAnswerRequest(BaseModel):
    question_number: int
    transcript: str
    duration_seconds: float


# =========================
# START INTERVIEW
# =========================
@router.post("/start")
async def start_interview(
    payload: StartInterviewRequest,
    user: Dict[str, Any] = Depends(require_user)
):
    role = payload.role
    difficulty = payload.difficulty
    count = payload.question_count

    questions_list = await generate_questions(role, difficulty, count)

    if not questions_list:
        raise HTTPException(status_code=500, detail="Question generation failed")

    questions = []
    for idx, q in enumerate(questions_list, start=1):
        questions.append({
            "question_number": idx,
            "question_text": q,
            "transcript": "",
            "duration_seconds": 0,
            "score": None,
            "answered_at": None,
        })

    db = get_db()
    session_doc = {
        "user_id": ObjectId(user["sub"]),
        "role": role,
        "difficulty": difficulty,
        "total_questions": count,
        "questions": questions,
        "current_question_index": 0,
        "score": 0,
        "status": "active",
        "recording_url": None,
        "created_at": datetime.now(timezone.utc)
    }

    res = db[INTERVIEW_SESSIONS_COLLECTION].insert_one(session_doc)

    return {
        "session_id": str(res.inserted_id),
        "questions": questions
    }


# =========================
# SAVE ANSWER
# =========================
@router.post("/{session_id}/answer")
async def save_answer(
    session_id: str,
    body: SaveAnswerRequest,
    user: Dict[str, Any] = Depends(require_user)
):
    db = get_db()

    try:
        oid = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid session id")

    result = db[INTERVIEW_SESSIONS_COLLECTION].update_one(
        {
            "_id": oid,
            "user_id": ObjectId(user["sub"]),
            "questions.question_number": body.question_number
        },
        {
            "$set": {
                "questions.$.transcript": body.transcript,
                "questions.$.duration_seconds": body.duration_seconds,
                "questions.$.answered_at": datetime.now(timezone.utc),
                "current_question_index": body.question_number

            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Session or question not found")

    return {"success": True}


# =========================
# DASHBOARD
# =========================
@router.get("/dashboard")
async def dashboard(user: Dict[str, Any] = Depends(require_user)):
    db = get_db()

    sessions = list(
        db[INTERVIEW_SESSIONS_COLLECTION].find(
            {"user_id": ObjectId(user["sub"])}
        ).sort("created_at", -1)
    )

    total = len(sessions)
    scores = [s["score"] for s in sessions if s.get("score") and s["score"] > 0]

    avg_score = round(sum(scores) / len(scores), 1) if scores else 0
    best_score = max(scores) if scores else 0
    last_score = scores[0] if scores else 0

    improvement = 0
    if len(scores) >= 2:
        improvement = round(scores[0] - scores[1], 1)

    return {
        "total_interviews": total,
        "average_score": avg_score,
        "best_score": best_score,
        "last_score": last_score,
        "improvement": improvement,
        "recent_interviews": [
            {
                "id": str(s["_id"]),
                "role": s.get("role", "Unknown"),
                "difficulty": s.get("difficulty", "Medium"),
                "score": s.get("score", 0),
                "status": s.get("status", "completed"),
                "created_at": s["created_at"].isoformat() if s.get("created_at") else None,
            }
            for s in sessions[:10]
        ]
    }


# =========================
# GET SESSION
# =========================
@router.get("/{session_id}")
async def get_session(session_id: str, user: Dict[str, Any] = Depends(require_user)):
    db = get_db()

    try:
        oid = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid session id")

    session = db[INTERVIEW_SESSIONS_COLLECTION].find_one({"_id": oid})

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session["id"] = str(session["_id"])
    session["user_id"] = str(session["user_id"])
    del session["_id"]

    return session


# =========================
# COMPLETE INTERVIEW (MAIN)
# =========================

@router.post("/complete/{session_id}")
async def complete_interview(
    session_id: str,
    payload: Dict[str, Any],
    background_tasks: BackgroundTasks,
    user: Dict[str, Any] = Depends(require_user)
):

    db = get_db()

    try:
        oid = ObjectId(session_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid session id")

    session = db[INTERVIEW_SESSIONS_COLLECTION].find_one({"_id": oid})

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    answers = payload.get("answers")

    if not answers:
        raise HTTPException(status_code=400, detail="Answers required")

    # attach transcripts
    for i, ans in enumerate(answers):
        if i < len(session["questions"]):
            session["questions"][i]["transcript"] = ans

    # ✅ mark as processing
    db[INTERVIEW_SESSIONS_COLLECTION].update_one(
        {"_id": oid},
        {
            "$set": {
                "questions": session["questions"],
                "status": "processing"
            }
        }
    )

    # ✅ run evaluation in background
    background_tasks.add_task(run_evaluation, oid, session["questions"])

    # 🚀 instant response
    return {
        "message": "Evaluation started",
        "status": "processing"
    }

async def run_evaluation(session_id, questions):
    try:
        db = get_db()

        evaluated_questions = await evaluate_answers(questions)

        if not evaluated_questions:
            raise Exception("Evaluation returned empty results")

        total_content = sum(q.get("content_score", 0) for q in evaluated_questions)
        total_confidence = sum(q.get("confidence_score", 0) for q in evaluated_questions)
        total_communication = sum(q.get("communication_score", 0) for q in evaluated_questions)
        total_score = sum(q.get("question_score", 0) for q in evaluated_questions)

        n = len(evaluated_questions)

        avg_content = round(total_content / n, 2)
        avg_confidence = round(total_confidence / n, 2)
        avg_communication = round(total_communication / n, 2)
        final_score = round(total_score / n, 2)

        db[INTERVIEW_SESSIONS_COLLECTION].update_one(
            {"_id": session_id},
            {
                "$set": {
                    "questions": evaluated_questions,
                    "average_content_score": avg_content,
                    "average_confidence_score": avg_confidence,
                    "average_communication_score": avg_communication,
                    "final_score": final_score,
                    "score": final_score,
                    "status": "completed",
                    "completed_at": datetime.now(timezone.utc)
                }
            }
        )
        print(f"✅ Evaluation completed for session {session_id}: {final_score}/10")

    except Exception as e:
        print(f"❌ Evaluation failed for session {session_id}: {str(e)}")
        db = get_db()
        db[INTERVIEW_SESSIONS_COLLECTION].update_one(
            {"_id": session_id},
            {
                "$set": {
                    "status": "failed",
                    "error": str(e),
                    "completed_at": datetime.now(timezone.utc)
                }
            }
        )