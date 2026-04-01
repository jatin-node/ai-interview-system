from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# load once globally
model = SentenceTransformer("all-MiniLM-L6-v2")


def compute_similarity(user_answer: str, reference_answer: str) -> float:
    """
    Compute semantic similarity between user answer and reference answer.
    Returns a score between 0-10.
    """
    if not user_answer or not reference_answer:
        return 0.0
    
    # If reference answer is too short, can't compute meaningful similarity
    if len(reference_answer.split()) < 3:
        return 5.0

    try:
        embeddings = model.encode([user_answer, reference_answer])

        # Cosine similarity returns value between -1 and 1, typically 0-1 for embeddings
        raw_similarity = cosine_similarity(
            [embeddings[0]],
            [embeddings[1]]
        )[0][0]

        # Scale from [0, 1] to [0, 10]
        # Apply slight non-linearity: penalize very low similarity more
        if raw_similarity < 0.3:
            scaled_score = raw_similarity * 3  # 0-0.9 range
        elif raw_similarity < 0.6:
            scaled_score = 0.9 + (raw_similarity - 0.3) * 3.67  # 0.9-9.9 range
        else:
            scaled_score = min(raw_similarity * 10, 10.0)
        
        return float(round(max(0, min(scaled_score, 10)), 2))
    
    except Exception as e:
        print(f"Similarity computation error: {e}")
        return 5.0