from datetime import datetime, timezone
from typing import Optional, Dict, Any
from bson import ObjectId


class UserModel:
    """Helper class for user documents.

    All methods return or modify plain dictionaries that map directly to the
    MongoDB representation stored in the `users` collection.  This keeps the
    persistence layer simple and avoids introducing an ORM.
    """

    @staticmethod
    def create_user_document(name: str, email: str, password_hash: str) -> Dict[str, Any]:
        """Construct a fresh user dictionary.
        """
        return {
            "name": name,
            "email": email,
            "password_hash": password_hash,
            "created_at": datetime.now(timezone.utc),
            "last_login": None,
        }

    @staticmethod
    def update_last_login(user_doc: Dict[str, Any]) -> Dict[str, Any]:
        """Stamp the current UTC time on ``last_login`` and return the document.

        This method mutates the passed dictionary and is useful when a login
        is successful to keep the stored timestamp accurate.
        """
        user_doc["last_login"] = datetime.now(timezone.utc)
        return user_doc


class InterviewSessionModel:
    """Helper class for interview session documents.

    Provides factory functions for creating and modifying session records.
    The sessions are stored in the `interview_sessions` collection and
    contain embedded question subdocuments.
    """

    @staticmethod
    def create_session_document(
        user_id: str,
        mode: str = "practice",
        job_role: str = "Software Engineer",
        total_questions: int = 5,
    ) -> Dict[str, Any]:
        """Create a new interview session document.

        The returned dictionary contains all required fields; scores and
        timestamps are initialized to ``None`` or sensible defaults.
        """
        return {
            # convert incoming string to ObjectId so queries/indexes work properly
            "user_id": ObjectId(user_id),
            "mode": mode,
            "job_role": job_role,
            "status": "active",  # active, paused, or completed
            "total_questions": total_questions,
            "current_question_index": 0,
            "questions": [],
            # aggregated scores calculated after session ends
            "average_content_score": None,
            "average_confidence_score": None,
            "average_communication_score": None,
            "final_score": None,
            "created_at": datetime.now(timezone.utc),
            "completed_at": None,
        }

    @staticmethod
    def add_question(
        session_doc: Dict[str, Any],
        question_number: int,
        question_text: str,
        audio_url: str,
        transcript: str = "",
    ) -> Dict[str, Any]:
        """Append a new question object to an existing session document.

        The question subdocument contains fields that will later hold scores and
        evaluation metadata.  ``duration_seconds`` and ``evaluated_at`` start
        empty and are filled in by whatever evaluation process you implement.
        """
        question = {
            "question_number": question_number,
            "question_text": question_text,
            "audio_url": audio_url,
            "transcript": transcript,
            # scoring fields: filled after evaluation
            "content_score": None,
            "confidence_score": None,
            "communication_score": None,
            "question_score": None,
            "duration_seconds": 0,
            "evaluated_at": None,
        }
        session_doc["questions"].append(question)
        return session_doc
