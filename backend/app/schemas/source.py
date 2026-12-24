from pydantic import BaseModel, ConfigDict

class SourceRead(BaseModel):
    id: str
    document_id: str | None = None
    chunk_id: str | None = None
    document_title: str | None = None
    page_number: int | None = None
    section_title: str | None = None
    excerpt: str

    model_config = ConfigDict(from_attributes=True)
