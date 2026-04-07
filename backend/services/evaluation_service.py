import asyncio
import json
import re
from typing import List, Dict

from services.gemini_service import call_gemini
from services.similarity_service import compute_similarity


# ======================
# HELPERS
# ======================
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


# ======================
# PARSE LLM OUTPUT
# ======================
def parse_llm(text: str):
    try:
        clean_text = text.strip()

        print(f"🔍 Parsing LLM response (first 300 chars): {clean_text[:300]}")

        # Remove markdown blocks
        if "```json" in clean_text:
            clean_text = clean_text.replace("```json", "").replace("```", "")
        elif "```" in clean_text:
            parts = clean_text.split("```")
            if len(parts) >= 2:
                clean_text = parts[1]

        clean_text = clean_text.strip()

        print(f"🔍 After markdown removal: {clean_text[:300]}")

        result = json.loads(clean_text)
        print(f"✅ JSON parsed successfully")
        return result

    except json.JSONDecodeError:
        print("❌ JSON decode failed, trying regex extraction...")

        try:
            match = re.search(r"\{.*\}", clean_text, re.DOTALL)
            if match:
                result = json.loads(match.group())
                print("✅ Regex extraction worked!")
                return result
        except Exception as e:
            print(f"❌ Regex parsing failed: {e}")

    except Exception as e:
        print(f"❌ LLM parsing error: {e}")

    return None


# ======================
# SINGLE QUESTION EVAL
# ======================
async def evaluate_single(q: Dict):

    transcript = (q.get("transcript") or "").strip()
    question_text = q.get("question_text")

    # =====================
    # EMPTY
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
    # GARBAGE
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
    # PROMPT
    # =====================
    prompt = f"""You are a strict FAANG-level technical interviewer.

Question: {question_text}
Answer: {transcript}

STRICT RULES:
- Output MUST be valid JSON
- NO markdown
- NO explanation
- ONLY JSON object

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
"""

    try:
        print(f"\n{'='*60}")
        print(f"📤 Sending to Gemini")
        print(f"{'='*60}")

        raw = await asyncio.wait_for(call_gemini(prompt), timeout=30)

        print(f"\n📥 Gemini Response:\n{raw}\n")

        # ✅ FIXED LINE
        parsed = parse_llm(raw)

        if not parsed:
            raise Exception("LLM parsing failed")

        # =====================
        # SCORE
        # =====================
        content_score = parse_score(parsed.get("score", 5))

        # =====================
        # ISSUES
        # =====================
        issues = parsed.get("issues", [])

        if isinstance(issues, str):
            issues = [issues]

        issues = [str(i).strip() for i in issues if i][:4]

        if not issues:
            issues = ["Feedback unavailable"]

        # =====================
        # CORRECT ANSWER
        # =====================
        correct_answer = parsed.get("correct_answer", [])

        if isinstance(correct_answer, str):
            correct_answer = re.split(r"[.\n•-]+", correct_answer)

        correct_answer = [str(i).strip() for i in correct_answer if i][:4]

        if not correct_answer:
            correct_answer = ["Provide structured answer"]

    except Exception as e:
        print(f"❌ Evaluation error: {e}")

        content_score = 5.0
        issues = ["Could not evaluate properly"]
        correct_answer = ["Improve clarity", "Add structure", "Explain properly"]

    # =====================
    # SIMILARITY
    # =====================
    try:
        similarity = compute_similarity(transcript, " ".join(correct_answer))
        content_score = 0.7 * content_score + 0.3 * similarity
        content_score = round(content_score, 2)
    except:
        pass

    # =====================
    # CONFIDENCE
    # =====================
    word_count = len(transcript.split())
    confidence_score = round(min((word_count / 8) * 2, 10), 2)

    # =====================
    # COMMUNICATION
    # =====================
    sentences = len(re.split(r"[.!?]+", transcript)) or 1
    avg_words = word_count / sentences

    fillers = ["um", "uh", "like", "you know"]
    filler_count = sum(transcript.lower().count(f) for f in fillers)

    communication_score = 10.0

    if word_count < 10:
        communication_score -= 3
    if avg_words < 5 or avg_words > 30:
        communication_score -= 2
    if filler_count > 5:
        communication_score -= 2

    communication_score = round(max(0, communication_score), 2)

    # =====================
    # FINAL SCORE
    # =====================
    question_score = round(
        0.5 * content_score +
        0.25 * confidence_score +
        0.25 * communication_score,
        2
    )

    return {
        **q,
        "content_score": content_score,
        "confidence_score": confidence_score,
        "communication_score": communication_score,
        "question_score": question_score,
        "issues": issues,
        "correct_answer": correct_answer
    }


# ======================
# BATCH
# ======================
async def evaluate_answers(questions: List[Dict]):
    tasks = [evaluate_single(q) for q in questions]
    return await asyncio.gather(*tasks)