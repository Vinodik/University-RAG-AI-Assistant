from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.deps import get_current_user
from app.models.user import User
from app.schemas.rag import SearchQuery, SearchResponse, SearchResultChunk
from app.rag.embeddings import generate_query_embedding
from app.rag.vector_store import vector_store

router = APIRouter()

@router.post("", response_model=SearchResponse)
def search_documents(
    query_in: SearchQuery,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not query_in.query.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")

    query_vector = generate_query_embedding(query_in.query)
    results = vector_store.search(
        query_vector=query_vector,
        top_k=query_in.limit,
        user_id=current_user.id,
        document_ids=query_in.document_ids,
        similarity_threshold=0.1
    )

    chunks = [
        SearchResultChunk(
            document_id=r["document_id"],
            document_title=r.get("document_title", "Document"),
            chunk_id=r.get("chunk_id", ""),
            page_number=r.get("page_number"),
            section_title=r.get("section_title"),
            content=r.get("content", ""),
            score=r["score"]
        )
        for r in results
    ]

    return SearchResponse(
        query=query_in.query,
        results=chunks
    )
