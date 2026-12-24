from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.schemas.message import MessageRead

class ConversationBase(BaseModel):
    title: str

class ConversationCreate(BaseModel):
    title: str = "New Conversation"

class ConversationUpdate(BaseModel):
    title: str

class ConversationRead(ConversationBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
    message_count: int = 0

    model_config = ConfigDict(from_attributes=True)

class ConversationDetailRead(ConversationRead):
    messages: list[MessageRead] = []
