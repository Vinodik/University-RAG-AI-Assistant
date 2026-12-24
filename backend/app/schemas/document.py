from datetime import datetime
from pydantic import BaseModel, ConfigDict

class DocumentChunkRead(BaseModel):
    id: str
    chunk_index: int
    page_number: int | None = None
    section_title: str | None = None
    content: str

    model_config = ConfigDict(from_attributes=True)

class DocumentRead(BaseModel):
    id: str
    owner_id: str | None = None
    title: str
    original_filename: str
    file_type: str
    file_size: int
    page_count: int
    processing_status: str
    processing_error: str | None = None
    uploaded_at: datetime
    indexed_at: datetime | None = None
    chunk_count: int = 0

    model_config = ConfigDict(from_attributes=True)

class DocumentDetailRead(DocumentRead):
    chunks: list[DocumentChunkRead] = []
