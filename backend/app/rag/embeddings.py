import numpy as np
from typing import List
from app.core.config import settings

_model = None

def get_embedding_model():
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer(settings.EMBEDDING_MODEL_NAME)
        except Exception as e:
            print(f"Warning: SentenceTransformer failed to load ({e}). Using lightweight hash-vector fallback.")
            _model = "hash_fallback"
    return _model

def generate_embeddings(texts: List[str]) -> np.ndarray:
    """
    Generates L2-normalized float32 numpy vectors for a list of texts.
    """
    if not texts:
        return np.array([], dtype=np.float32)

    model = get_embedding_model()

    if model != "hash_fallback":
        embeddings = model.encode(texts, convert_to_numpy=True, show_progress_bar=False)
        # Normalize vectors for cosine similarity
        norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        normalized = embeddings / norms
        return normalized.astype(np.float32)
    else:
        # Fallback deterministic pseudo-vectorizer (dim=384)
        vectors = []
        for text in texts:
            vec = np.zeros(384, dtype=np.float32)
            words = text.lower().split()
            for idx, word in enumerate(words):
                h = hash(word) % 384
                vec[h] += 1.0
            norm = np.linalg.norm(vec)
            if norm > 0:
                vec = vec / norm
            vectors.append(vec)
        return np.array(vectors, dtype=np.float32)

def generate_query_embedding(query: str) -> np.ndarray:
    embeddings = generate_embeddings([query])
    return embeddings[0]
