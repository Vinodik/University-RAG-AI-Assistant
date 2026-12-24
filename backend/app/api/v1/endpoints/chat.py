from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.deps import get_current_user
from app.models.user import User
from app.schemas.rag import ChatRequest, ChatResponse
from app.services import chat_service
from app.repositories import message_repo

router = APIRouter()

@router.post("", response_model=ChatResponse)
def chat_message(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message content cannot be empty.")

    try:
        res = chat_service.process_chat_message(
            db=db,
            user_id=current_user.id,
            message_text=req.message,
            conversation_id=req.conversation_id,
            document_ids=req.document_ids
        )
        return res
    except Exception as e:
        print(f"Chat processing error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{message_id}/retry", response_model=ChatResponse)
def retry_message(
    message_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    msg = message_repo.get_message_by_id(db, message_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    if msg.role != "user":
        raise HTTPException(status_code=400, detail="Only user messages can be retried.")

    res = chat_service.process_chat_message(
        db=db,
        user_id=current_user.id,
        message_text=msg.content,
        conversation_id=msg.conversation_id
    )
    return res
