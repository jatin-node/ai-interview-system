import re
from typing import Dict


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip())


def extract_features(transcript: str, duration: float) -> Dict:
    """
    Extract linguistic and delivery features from the transcript.
    Returns a dictionary of features used for confidence and communication scoring.
    """
    text = clean_text(transcript)
    words = text.split()
    word_count = len(words)

    sentences = len([s for s in re.split(r"[.!?]+", text) if s.strip()]) or 1

    words_per_sec = word_count / duration if duration > 0 else 0

    fillers = ["um", "uh", "like", "you know", "basically", "actually", "so", "just"]
    filler_count = sum(
        len(re.findall(rf"\b{f}\b", text.lower())) for f in fillers
    )

    pause_ratio = filler_count / max(word_count, 1)

    unique_words = len(set(words))
    lexical_diversity = unique_words / max(word_count, 1)

    avg_words_per_sentence = word_count / sentences

    # Fluency: check for hesitations (multiple spaces, repeated words)
    hesitation_count = len(re.findall(r"(\w+)\s+\1", text.lower()))

    return {
        "word_count": word_count,
        "words_per_sec": words_per_sec,
        "filler_count": filler_count,
        "pause_ratio": pause_ratio,
        "lexical_diversity": lexical_diversity,
        "avg_words_per_sentence": avg_words_per_sentence,
        "hesitation_count": hesitation_count,
        "duration": duration
    }


def calculate_confidence(features: Dict) -> float:
    """
    Calculate confidence score (0-10) based on delivery features.
    Factors: speech speed, word count, use of filler words, hesitations.
    """
    score = 10.0

    # Word count penalty (need minimum content)
    if features["word_count"] < 10:
        score -= 4
    elif features["word_count"] < 20:
        score -= 2

    # Speech speed analysis (optimal: 1.5-2.5 words/sec)
    words_per_sec = features["words_per_sec"]
    if words_per_sec < 0.8:  # too slow = nervousness
        score -= 3
    elif words_per_sec > 3.5:  # too fast = rushed
        score -= 2

    # Filler words penalty (significant impact on confidence)
    if features["filler_count"] > 5:
        score -= 3
    elif features["filler_count"] > 2:
        score -= 1.5

    # Pause ratio penalty
    if features["pause_ratio"] > 0.15:
        score -= 1.5

    # Hesitation penalty
    if features["hesitation_count"] > 2:
        score -= 1

    return float(round(max(0, min(score, 10)), 2))


def calculate_communication(features: Dict) -> float:
    """
    Calculate communication score (0-10) based on clarity and structure.
    Factors: sentence length, lexical diversity, filler words, organization.
    """
    score = 10.0

    # Sentence structure (optimal: 10-20 words per sentence)
    avg_wps = features["avg_words_per_sentence"]
    if avg_wps < 5:  # too fragmented
        score -= 2
    elif avg_wps > 30:  # too complex, hard to follow
        score -= 2
    elif 10 <= avg_wps <= 20:  # optimal range
        score += 0.5

    # Lexical diversity (vocabulary range)
    lex_div = features["lexical_diversity"]
    if lex_div < 0.3:  # very repetitive
        score -= 2.5
    elif lex_div < 0.5:  # somewhat repetitive
        score -= 1
    elif lex_div > 0.7:  # good variety
        score += 0.5

    # Filler words impact on clarity
    if features["filler_count"] > 8:
        score -= 2.5
    elif features["filler_count"] > 4:
        score -= 1

    # Overall length check (need minimum to assess communication)
    if features["word_count"] < 8:
        score -= 3

    return float(round(max(0, min(score, 10)), 2))