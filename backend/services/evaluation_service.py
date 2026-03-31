from typing import List, Dict
from services.gemini_service import client
import json


def is_garbage(text: str) -> bool:
    words = text.split()

    # too short
    if len(words) <= 2:
        return True

    # low meaningful character ratio
    letters = sum(c.isalpha() for c in text)
    return letters / max(len(text), 1) < 0.5


def parse_score(raw_score):
    try:
        if isinstance(raw_score, str):
            raw_score = raw_score.replace("/10", "").strip()
        return float(raw_score)
    except:
        return 5.0


async def evaluate_answers(questions: List[Dict]):

    evaluated = []

    for q in questions:

        transcript = (q.get("transcript") or "").strip()
        question_text = q.get("question_text")

        # =========================
        # 1️⃣ EMPTY / SKIPPED
        # =========================
        if not transcript:

            q.update({
                "content_score": 0,
                "confidence_score": 0,
                "question_score": 0,
                "issues": ["You did not attempt this question"],
                "correct_answer": [
                    "Understand the question requirements",
                    "Explain the concept clearly",
                    "Provide example or real-world use case"
                ],
                "evaluated_at": True
            })

            evaluated.append(q)
            continue

        # =========================
        # 2️⃣ GARBAGE INPUT
        # =========================
        if is_garbage(transcript):

            prompt = f"""
Question: {question_text}

Return STRICT JSON:

{{
  "score": 0,
  "issues": ["Answer is not meaningful or relevant"],
  "correct_answer": ["Provide the correct explanation in simple terms"]
}}
"""

            response = client.models.generate_content(
                model="gemini-3-flash-preview",
                contents=prompt
            )

            text = response.text

            try:
                clean_text = text.strip().replace("```json", "").replace("```", "")
                data = json.loads(clean_text)

                issues = data.get("issues", [])
                correct_answer = data.get("correct_answer", [])

            except:
                issues = ["Answer is invalid"]
                correct_answer = ["Provide a structured and meaningful answer"]

            q.update({
                "content_score": 0,
                "confidence_score": 1,
                "question_score": 0,
                "issues": issues,
                "correct_answer": correct_answer,
                "evaluated_at": True
            })

            evaluated.append(q)
            continue

        # =========================
        # 3️⃣ NORMAL EVALUATION
        # =========================
        prompt = f"""
You are a strict FAANG-level technical interviewer.

Evaluate the candidate answer.

Question: {question_text}
Answer: {transcript}

Return STRICT JSON ONLY:

{{
  "score": X,
  "issues": ["missing point", "incorrect logic"],
  "correct_answer": ["step1", "step2", "step3"]
}}
"""

        response = client.models.generate_content(
            model="gemini-3-flash-preview",
            contents=prompt
        )

        text = response.text

        try:
            clean_text = text.strip().replace("```json", "").replace("```", "")
            data = json.loads(clean_text)

            raw_score = data.get("score", 5)
            content_score = parse_score(raw_score)

            issues = data.get("issues", [])
            correct_answer = data.get("correct_answer", [])

        except Exception as e:
            print("JSON ERROR:", e)
            print("RAW:", text)

            content_score = 5
            issues = ["Could not evaluate properly"]
            correct_answer = ["Try answering more clearly"]

        # =========================
        # CONFIDENCE (IMPROVED)
        # =========================
        word_count = len(transcript.split())

        # better scaling
        confidence_score = min((word_count / 8) * 2, 10)

        # =========================
        # FINAL SCORE
        # =========================
        question_score = 0.7 * content_score + 0.3 * confidence_score

        q.update({
            "content_score": round(content_score, 2),
            "confidence_score": round(confidence_score, 2),
            "question_score": round(question_score, 2),
            "issues": issues,
            "correct_answer": correct_answer,
            "evaluated_at": True
        })

        evaluated.append(q)

    return evaluated