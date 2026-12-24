from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.schemas.source import SourceRead

class MessageBase(BaseModel):
    role: str
    content: str

class MessageCreate(MessageBase):
    conversation_id: str

class MessageRead(MessageBase):
    id: str
    conversation_id: str
    status: str
    created_at: datetime
    sources: list[SourceRead] = []

    model_config = ConfigDict(from_attributes=True)
