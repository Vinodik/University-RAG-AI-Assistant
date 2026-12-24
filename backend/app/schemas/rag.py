from pydantic import BaseModel
from app.schemas.source import SourceRead

class ChatRequest(BaseModel):
    conversation_id: str | None = None
    message: str
    document_ids: list[str] | None = None  # Optional filter for specific documents

class ChatResponse(BaseModel):
    conversation_id: str
    message_id: str
    content: str
    sources: list[SourceRead] = []

class SearchQuery(BaseModel):
    query: str
    limit: int = 5
    document_ids: list[str] | None = None

class SearchResultChunk(BaseModel):
    document_id: str
    document_title: str
    chunk_id: str
    page_number: int | None = None
    section_title: str | None = None
    content: str
    score: float

class SearchResponse(BaseModel):
    query: str
    results: list[SearchResultChunk] = []
