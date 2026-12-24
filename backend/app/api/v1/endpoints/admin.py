from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.deps import get_current_admin
from app.models.user import User
from app.schemas.user import UserRead
from app.repositories import user_repo, document_repo
from app.rag.vector_store import vector_store

router = APIRouter()

@router.get("/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    total_users = user_repo.get_users_count(db)
    total_docs = document_repo.get_all_documents_count(db)
    indexed_chunks = len(vector_store.metadata) if vector_store.metadata else 0

    return {
        "total_users": total_users,
        "total_documents": total_docs,
        "total_vector_chunks": indexed_chunks,
        "system_status": "Healthy"
    }

@router.get("/users", response_model=List[UserRead])
def list_all_users(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [UserRead.model_validate(u) for u in users]
