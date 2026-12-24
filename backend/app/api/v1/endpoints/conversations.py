from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.deps import get_current_user
from app.models.user import User
from app.schemas.conversation import (
    ConversationRead,
    ConversationDetailRead,
    ConversationCreate,
    ConversationUpdate
)
from app.repositories import conversation_repo, message_repo

router = APIRouter()

@router.get("", response_model=List[ConversationRead])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    convs = conversation_repo.get_user_conversations(db, current_user.id)
    res = []
    for c in convs:
        read_obj = ConversationRead.model_validate(c)
        read_obj.message_count = len(c.messages)
        res.append(read_obj)
    return res

@router.post("", response_model=ConversationRead, status_code=status.HTTP_201_CREATED)
def create_conversation(
    req: ConversationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = conversation_repo.create_conversation(db, current_user.id, req.title)
    read_obj = ConversationRead.model_validate(conv)
    read_obj.message_count = 0
    return read_obj

@router.get("/{conversation_id}", response_model=ConversationDetailRead)
def get_conversation_detail(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = conversation_repo.get_conversation_by_id(db, conversation_id, current_user.id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    messages = message_repo.get_conversation_messages(db, conversation_id)

    detail = ConversationDetailRead.model_validate(conv)
    detail.messages = messages
    detail.message_count = len(messages)
    return detail

@router.patch("/{conversation_id}", response_model=ConversationRead)
def update_conversation(
    conversation_id: str,
    req: ConversationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = conversation_repo.get_conversation_by_id(db, conversation_id, current_user.id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    updated = conversation_repo.update_conversation_title(db, conversation_id, req.title)
    return ConversationRead.model_validate(updated)

@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    success = conversation_repo.delete_conversation(db, conversation_id, current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return None
