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
            "confidence_score": 0.5,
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
  "issues": ["point1","point2","point3","point4"],
  "correct_answer": ["point1","point2","point3","point4"]
}}
"""

    try:
        raw = await asyncio.wait_for(call_gemini(prompt), timeout=30)
        parsed = parse_llm(raw)

        if not parsed:
            raise Exception("Parsing failed")

        content_score = parse_score(parsed.get("score", 5))

        issues = parsed.get("issues", [])
        if isinstance(issues, str):
            issues = [issues]
        issues = [str(i).strip() for i in issues if i][:4]

        correct_answer = parsed.get("correct_answer", [])
        if isinstance(correct_answer, str):
            correct_answer = re.split(r"[.\n•-]+", correct_answer)
        correct_answer = [str(i).strip() for i in correct_answer if i][:4]

    except:
        content_score = 5.0
        issues = ["Could not evaluate properly"]
        correct_answer = ["Improve clarity", "Add structure", "Explain properly"]

    # =====================
    # SIMILARITY
    # =====================
    try:
        similarity = compute_similarity(transcript, " ".join(correct_answer))
        content_score = round(0.7 * content_score + 0.3 * similarity, 2)
    except:
        pass

    # prevent fallback inflation
    if "Could not evaluate properly" in issues:
        content_score = min(content_score, 4)

    # =====================
    # CONFIDENCE
    # =====================
    words = transcript.lower().split()
    word_count = max(len(words), 1)

    length_score = min((word_count / 40) * 10, 10)

    try:
        duration = q.get("duration_seconds", 1)
        wps = word_count / max(duration, 1)

        if 1.5 <= wps <= 3:
            speaking_rate_score = 10
        elif 1.0 <= wps < 1.5 or 3 < wps <= 4:
            speaking_rate_score = 7
        else:
            speaking_rate_score = 4
    except:
        speaking_rate_score = 5

    sentences = max(1, len(re.split(r"[.!?]+", transcript)))
    avg_words = word_count / sentences

    if 8 <= avg_words <= 20:
        sentence_score = 10
    elif 5 <= avg_words < 8 or 20 < avg_words <= 30:
        sentence_score = 7
    else:
        sentence_score = 4

    fillers = ["um", "uh", "like", "you know"]
    filler_count = sum(transcript.lower().count(f) for f in fillers)
    filler_ratio = filler_count / word_count

    if filler_ratio < 0.02:
        fluency_score = 10
    elif filler_ratio < 0.05:
        fluency_score = 8
    elif filler_ratio < 0.1:
        fluency_score = 6
    else:
        fluency_score = 3

    unique_words = len(set(words))
    diversity_ratio = unique_words / word_count

    if diversity_ratio > 0.7:
        diversity_score = 10
    elif diversity_ratio > 0.5:
        diversity_score = 7
    else:
        diversity_score = 4

    repetition_penalty = -2 if sum(words.count(w) > 3 for w in set(words)) > 3 else 0

    confidence_score = round(
        0.3 * length_score +
        0.2 * speaking_rate_score +
        0.2 * sentence_score +
        0.15 * fluency_score +
        0.15 * diversity_score +
        repetition_penalty,
        2
    )

    confidence_score = max(0, min(confidence_score, 10))

    # =====================
    # COMMUNICATION
    # =====================
    sentences_list = [s.strip() for s in re.split(r"[.!?]+", transcript) if s.strip()]
    sentences = len(sentences_list) or 1

    avg_words = word_count / sentences

    if 8 <= avg_words <= 20:
        sentence_clarity_score = 10
    elif 5 <= avg_words < 8 or 20 < avg_words <= 30:
        sentence_clarity_score = 7
    else:
        sentence_clarity_score = 4

    structure_score = 10 if sentences >= 3 else 7 if sentences == 2 else 4

    if filler_ratio < 0.02:
        fluency_score = 10
    elif filler_ratio < 0.05:
        fluency_score = 8
    else:
        fluency_score = 5

    if diversity_ratio > 0.7:
        repetition_score = 10
    elif diversity_ratio > 0.5:
        repetition_score = 7
    else:
        repetition_score = 4

    sentence_lengths = [len(s.split()) for s in sentences_list]
    flow_score = 10 if len(sentence_lengths) > 1 and max(sentence_lengths) - min(sentence_lengths) < 10 else 7

    communication_score = round(
        0.25 * sentence_clarity_score +
        0.2 * structure_score +
        0.2 * fluency_score +
        0.2 * repetition_score +
        0.15 * flow_score,
        2
    )

    communication_score = max(0, min(communication_score, 10))

    # =====================
    # SCORE CORRECTION
    # =====================
    if content_score < 4:
        confidence_score *= 0.6
        communication_score *= 0.6

    if content_score < 2:
        confidence_score *= 0.4
        communication_score *= 0.4

    confidence_score = max(0, min(confidence_score, 10))
    communication_score = max(0, min(communication_score, 10))

    # =====================
    # FINAL
    # =====================
    question_score = round(
        0.5 * content_score +
        0.25 * confidence_score +
        0.25 * communication_score,
        2
    )

    return {
        **q,
        "content_score": round(content_score, 2),
        "confidence_score": round(confidence_score, 2),
        "communication_score": round(communication_score, 2),
        "question_score": round(question_score, 2),
        "issues": issues,
        "correct_answer": correct_answer
    }


# ======================
# BATCH
# ======================
async def evaluate_answers(questions: List[Dict]):
    return await asyncio.gather(*[evaluate_single(q) for q in questions])