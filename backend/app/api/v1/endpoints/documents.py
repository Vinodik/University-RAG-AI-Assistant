from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.deps import get_current_user
from app.models.user import User
from app.schemas.document import DocumentRead, DocumentDetailRead
from app.repositories import document_repo
from app.services import document_service

router = APIRouter()

@router.get("", response_model=List[DocumentRead])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    docs = document_repo.get_documents_for_user(db, current_user.id, include_shared=True)
    res = []
    for d in docs:
        d_read = DocumentRead.model_validate(d)
        d_read.chunk_count = len(d.chunks)
        res.append(d_read)
    return res

@router.post("/upload", response_model=DocumentRead)
async def upload_document(
    file: UploadFile = File(...),
    is_shared: bool = Form(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Security: Only admins can upload shared institutional documents
    if is_shared and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can upload shared institutional documents.")

    content = await file.read()
    if len(content) > 50 * 1024 * 1024:  # 50 MB limit
        raise HTTPException(status_code=400, detail="File size exceeds maximum 50MB limit.")

    try:
        result = document_service.handle_document_upload(
            db=db,
            file_bytes=content,
            filename=file.filename,
            owner_id=current_user.id,
            is_shared=is_shared
        )
        doc = result["document"]
        read_obj = DocumentRead.model_validate(doc)
        read_obj.chunk_count = len(doc.chunks)
        return read_obj
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process upload: {str(e)}")

@router.get("/{document_id}", response_model=DocumentDetailRead)
def get_document_detail(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = document_repo.get_document_by_id(db, document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if doc.owner_id and doc.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied.")

    read_obj = DocumentDetailRead.model_validate(doc)
    read_obj.chunk_count = len(doc.chunks)
    return read_obj

@router.get("/{document_id}/content")
def get_document_full_content(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = document_repo.get_document_by_id(db, document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if doc.owner_id and doc.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied.")

    # Read disk file text or aggregate chunks
    full_text = ""
    import os
    if os.path.exists(doc.storage_path):
        try:
            with open(doc.storage_path, "r", encoding="utf-8", errors="ignore") as f:
                full_text = f.read()
        except Exception:
            full_text = "\n\n".join([c.content for c in doc.chunks])
    else:
        full_text = "\n\n".join([c.content for c in doc.chunks])

    chunk_data = [
        {
            "id": c.id,
            "chunk_index": c.chunk_index,
            "page_number": c.page_number,
            "section_title": c.section_title,
            "content": c.content
        }
        for c in doc.chunks
    ]

    return {
        "id": doc.id,
        "title": doc.title,
        "original_filename": doc.original_filename,
        "file_type": doc.file_type,
        "file_size": doc.file_size,
        "page_count": doc.page_count,
        "processing_status": doc.processing_status,
        "uploaded_at": doc.uploaded_at,
        "full_text": full_text,
        "chunks": chunk_data
    }

@router.get("/{document_id}/preview")
def preview_document_file(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = document_repo.get_document_by_id(db, document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if doc.owner_id and doc.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied.")

    import os
    if not os.path.exists(doc.storage_path):
        raise HTTPException(status_code=404, detail="Source file not found on server disk.")

    media_type = "application/pdf" if doc.file_type == "pdf" else "text/plain"
    return FileResponse(
        path=doc.storage_path,
        media_type=media_type,
        filename=doc.original_filename
    )

@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = document_repo.get_document_by_id(db, document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if doc.owner_id and doc.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied.")

    success = document_service.delete_document_completely(db, document_id)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to delete document.")
    return None

@router.post("/{document_id}/reindex", response_model=DocumentRead)
def reindex_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = document_repo.get_document_by_id(db, document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if doc.owner_id and doc.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied.")

    # Remove existing chunks and vectors
    from app.rag.vector_store import vector_store
    vector_store.delete_document_chunks(document_id)

    # Re-run pipeline
    success = document_service.process_and_index_document(db, document_id)
    if not success:
        raise HTTPException(status_code=500, detail="Re-indexing failed.")

    refreshed = document_repo.get_document_by_id(db, document_id)
    read_obj = DocumentRead.model_validate(refreshed)
    read_obj.chunk_count = len(refreshed.chunks)
    return read_obj
