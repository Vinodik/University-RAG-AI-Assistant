from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.message import Message
from app.models.source import MessageSource

def create_message(
    db: Session,
    conversation_id: str,
    role: str,
    content: str,
    status: str = "completed"
) -> Message:
    msg = Message(
        conversation_id=conversation_id,
        role=role,
        content=content,
        status=status
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg

def add_message_sources(db: Session, message_id: str, sources_data: List[dict]):
    sources = []
    for src in sources_data:
        ms = MessageSource(
            message_id=message_id,
            document_id=src.get("document_id"),
            chunk_id=src.get("chunk_id"),
            document_title=src.get("document_title"),
            page_number=src.get("page_number"),
            section_title=src.get("section_title"),
            excerpt=src.get("excerpt", "")
        )
        sources.append(ms)
        db.add(ms)
    db.commit()
    return sources

def get_conversation_messages(db: Session, conversation_id: str) -> List[Message]:
    return db.query(Message).filter(Message.conversation_id == conversation_id).order_by(Message.created_at.asc()).all()

def get_message_by_id(db: Session, message_id: str) -> Optional[Message]:
    return db.query(Message).filter(Message.id == message_id).first()
