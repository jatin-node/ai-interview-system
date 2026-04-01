import asyncio
import json
import re
from typing import List, Dict

from services.gemini_service import call_gemini
from services.similarity_service import compute_similarity


def is_garbage(text: str) -> bool:
    words = text.split()

    if len(words) <= 2:
        return True

    if len(set(words)) <= 2:
        return True

    letters = sum(c.isalpha() for c in text)
    return letters / max(len(text), 1) < 0.5


def parse_score(raw):
    try:
        clean = str(raw).replace("/10", "").strip()
        score = float(clean)
        return float(round(max(0, min(score, 10)), 2))
    except:
        return 5.0


def parse_llm(text: str):
    try:
        clean_text = text.strip()

        if "```json" in clean_text:
            clean_text = clean_text.replace("```json", "").replace("```", "")
        elif "```" in clean_text:
            parts = clean_text.split("```")
            if len(parts) >= 2:
                clean_text = parts[1]

        clean_text = clean_text.strip()

        return json.loads(clean_text)

    except:
        try:
            match = re.search(r"\{.*\}", clean_text, re.DOTALL)
            if match:
                return json.loads(match.group())
        except:
            pass

    return None


async def evaluate_single(q: Dict):

    transcript = (q.get("transcript") or "").strip()
    question_text = q.get("question_text")
    duration = q.get("duration_seconds", 0)

    # =====================
    # EMPTY ANSWER
    # =====================
    if not transcript:
        return {
            **q,
            "content_score": 0.0,
            "confidence_score": 0.0,
            "communication_score": 0.0,
            "question_score": 0.0,
            "issues": ["You did not attempt this question"],
            "correct_answer": [
                "Understand the question properly",
                "Explain concept clearly",
                "Give structured answer",
                "Add example if possible"
            ]
        }

    # =====================
    # GARBAGE ANSWER
    # =====================
    if is_garbage(transcript):
        return {
            **q,
            "content_score": 0.0,
            "confidence_score": 1.0,
            "communication_score": 0.0,
            "question_score": 0.0,
            "issues": ["Answer too short or not meaningful"],
            "correct_answer": [
                "Give complete explanation",
                "Use proper technical terms",
                "Structure your answer",
                "Avoid very short responses"
            ]
        }

    # =====================
    # LLM PROMPT
    # =====================
    prompt = f"""You are a strict FAANG-level technical interviewer.

Question: {question_text}
Answer: {transcript}

Return ONLY JSON:
{{
  "score": X,
  "issues": [
    "point 1",
    "point 2",
    "point 3",
    "point 4"
  ],
  "correct_answer": [
    "key point 1",
    "key point 2",
    "key point 3",
    "key point 4"
  ]
}}

Rules:
- Max 4 issues
- Max 4 correct_answer points
- Each point MUST be one line
- No paragraph
"""

    try:
        raw = await asyncio.wait_for(call_gemini(prompt), timeout=10)
        parsed = parse_llm(raw)

        if not parsed:
            raise Exception("Bad LLM output")

        content_score = parse_score(parsed.get("score", 5))

        # =====================
        # ISSUES CLEANING
        # =====================
        issues = parsed.get("issues", [])

        if isinstance(issues, str):
            issues = [issues]

        if isinstance(issues, list):
            issues = [str(i).strip() for i in issues if i][:4]
        else:
            issues = []

        if not issues:
            issues = ["Feedback unavailable"]

        # =====================
        # CORRECT ANSWER CLEANING
        # =====================
        correct_answer = parsed.get("correct_answer", [])

        if isinstance(correct_answer, str):
            correct_answer = re.split(r"[.\n•-]+", correct_answer)

        if isinstance(correct_answer, list):
            correct_answer = [str(i).strip() for i in correct_answer if i][:4]
        else:
            correct_answer = []

        if not correct_answer:
            correct_answer = ["Provide a structured and complete answer"]

    except Exception as e:
        print("Evaluation error:", e)

        content_score = 5.0
        issues = ["Could not evaluate properly"]
        correct_answer = ["Improve clarity", "Add structure", "Explain properly"]

    # =====================
    # SIMILARITY (FIXED)
    # =====================
    correct_answer_text = " ".join(correct_answer)

    if correct_answer_text:
        try:
            similarity_score = compute_similarity(transcript, correct_answer_text)
            content_score = 0.7 * content_score + 0.3 * similarity_score
            content_score = float(round(max(0, min(content_score, 10)), 2))
        except Exception as e:
            print("Similarity error:", e)

    # =====================
    # CONFIDENCE
    # =====================
    word_count = len(transcript.split())
    confidence_score = float(round(min((word_count / 8) * 2, 10), 2))

    # =====================
    # COMMUNICATION
    # =====================
    sentences = len([s for s in re.split(r"[.!?]+", transcript) if s.strip()]) or 1
    avg_words = word_count / sentences

    fillers = ["um", "uh", "like", "you know", "basically", "actually", "so"]
    filler_count = sum(len(re.findall(rf"\b{f}\b", transcript.lower())) for f in fillers)

    communication_score = 10.0

    if word_count < 10:
        communication_score -= 3
    if avg_words < 5 or avg_words > 30:
        communication_score -= 2
    if filler_count > 5:
        communication_score -= 2

    communication_score = float(round(max(0, min(communication_score, 10)), 2))

    # =====================
    # FINAL SCORE
    # =====================
    question_score = (
        0.5 * content_score +
        0.25 * confidence_score +
        0.25 * communication_score
    )

    question_score = float(round(max(0, min(question_score, 10)), 2))

    return {
        **q,
        "content_score": content_score,
        "confidence_score": confidence_score,
        "communication_score": communication_score,
        "question_score": question_score,
        "issues": issues,
        "correct_answer": correct_answer
    }


async def evaluate_answers(questions: List[Dict]):
    tasks = [evaluate_single(q) for q in questions]
    results = await asyncio.gather(*tasks, return_exceptions=False)
    return results