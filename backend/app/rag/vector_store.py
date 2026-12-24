import os
import json
import numpy as np
from typing import List, Dict, Any, Optional
from app.core.config import settings

METADATA_FILE = os.path.join(settings.VECTOR_INDEX_DIR, "index_metadata.json")
VECTORS_FILE = os.path.join(settings.VECTOR_INDEX_DIR, "index_vectors.npy")

class VectorStore:
    def __init__(self):
        self.metadata: List[Dict[str, Any]] = []
        self.vectors: Optional[np.ndarray] = None
        self._load()

    def _load(self):
        if os.path.exists(METADATA_FILE) and os.path.exists(VECTORS_FILE):
            try:
                with open(METADATA_FILE, "r", encoding="utf-8") as f:
                    self.metadata = json.load(f)
                self.vectors = np.load(VECTORS_FILE)
            except Exception as e:
                print(f"Error loading vector index: {e}. Starting fresh index.")
                self.metadata = []
                self.vectors = None

    def _save(self):
        try:
            with open(METADATA_FILE, "w", encoding="utf-8") as f:
                json.dump(self.metadata, f, ensure_ascii=False, indent=2)
            if self.vectors is not None:
                np.save(VECTORS_FILE, self.vectors)
        except Exception as e:
            print(f"Error saving vector index: {e}")

    def add_chunks(self, chunks_data: List[Dict[str, Any]], embeddings: np.ndarray):
        """
        Adds chunk metadata and embeddings to the persistent index.
        """
        if not chunks_data or embeddings is None or len(embeddings) == 0:
            return

        if self.vectors is None or len(self.vectors) == 0:
            self.vectors = embeddings.astype(np.float32)
            self.metadata = list(chunks_data)
        else:
            self.vectors = np.vstack([self.vectors, embeddings.astype(np.float32)])
            self.metadata.extend(chunks_data)

        self._save()

    def delete_document_chunks(self, document_id: str):
        """
        Removes all vectors and metadata belonging to document_id.
        """
        if not self.metadata or self.vectors is None:
            return

        keep_indices = [i for i, item in enumerate(self.metadata) if item.get("document_id") != document_id]

        if len(keep_indices) == len(self.metadata):
            return  # Nothing removed

        if keep_indices:
            self.metadata = [self.metadata[i] for i in keep_indices]
            self.vectors = self.vectors[keep_indices]
        else:
            self.metadata = []
            self.vectors = None

        self._save()

    def search(
        self,
        query_vector: np.ndarray,
        top_k: int = 5,
        user_id: Optional[str] = None,
        document_ids: Optional[List[str]] = None,
        similarity_threshold: float = 0.2
    ) -> List[Dict[str, Any]]:
        """
        Performs vector similarity search filtered by authorization and document scope.
        Returns top_k results with similarity scores.
        """
        if self.vectors is None or len(self.vectors) == 0 or not self.metadata:
            return []

        # Calculate cosine similarity (inner product of normalized vectors)
        scores = np.dot(self.vectors, query_vector)

        # Filter candidates based on authorization and document_ids
        results = []
        for idx, score in enumerate(scores):
            meta = self.metadata[idx]

            # Security check: User can access if they own doc OR doc is shared (owner_id is None)
            doc_owner = meta.get("owner_id")
            if user_id and doc_owner and doc_owner != user_id:
                continue

            # Document ID filter check
            if document_ids and meta.get("document_id") not in document_ids:
                continue

            if score >= similarity_threshold:
                item = dict(meta)
                item["score"] = float(score)
                results.append(item)

        # Sort descending by similarity score
        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_k]

# Global singleton
vector_store = VectorStore()
