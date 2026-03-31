from datetime import datetime, timezone
from typing import Dict, Any
from bson import ObjectId


class UserModel:
    @staticmethod
    def create_user_document(name: str, email: str, password_hash: str) -> Dict[str, Any]:
        return {
            "name": name,
            "email": email,
            "password_hash": password_hash,
            "created_at": datetime.now(timezone.utc),
            "last_login": None,
        }


class InterviewSessionModel:

    @staticmethod
    def create_session_document(
        user_id: str,
        job_role: str,
        total_questions: int,
    ) -> Dict[str, Any]:

        return {
            "user_id": ObjectId(user_id),
            "job_role": job_role,
            "status": "active",
            "total_questions": total_questions,
            "current_question_index": 0,

            "questions": [],

            "average_content_score": 0,
            "average_confidence_score": 0,
            "final_score": 0,

            "created_at": datetime.now(timezone.utc),
            "completed_at": None,
        }

    @staticmethod
    def add_question(
        session_doc: Dict[str, Any],
        question_number: int,
        question_text: str,
    ) -> Dict[str, Any]:

        question = {
            "question_number": question_number,
            "question_text": question_text,
            "transcript": "",

            "content_score": 0,
            "confidence_score": 0,
            "question_score": 0,

            "feedback": "",

            "duration_seconds": 0,
            "evaluated_at": None,
        }

        session_doc["questions"].append(question)
        return session_doc