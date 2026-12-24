from typing import List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.document import Document, DocumentChunk

def create_document(
    db: Session,
    owner_id: Optional[str],
    title: str,
    original_filename: str,
    storage_path: str,
    file_type: str,
    file_size: int,
    content_hash: str = None
) -> Document:
    doc = Document(
        owner_id=owner_id,
        title=title,
        original_filename=original_filename,
        storage_path=storage_path,
        file_type=file_type,
        file_size=file_size,
        content_hash=content_hash,
        processing_status="pending"
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc

def get_documents_for_user(db: Session, user_id: str, include_shared: bool = True) -> List[Document]:
    query = db.query(Document)
    if include_shared:
        query = query.filter((Document.owner_id == user_id) | (Document.owner_id.is_(None)))
    else:
        query = query.filter(Document.owner_id == user_id)
    return query.order_by(Document.uploaded_at.desc()).all()

def get_document_by_id(db: Session, document_id: str) -> Optional[Document]:
    return db.query(Document).filter(Document.id == document_id).first()

def get_document_by_hash(db: Session, content_hash: str, owner_id: str) -> Optional[Document]:
    if not content_hash:
        return None
    return db.query(Document).filter(
        Document.content_hash == content_hash,
        (Document.owner_id == owner_id) | (Document.owner_id.is_(None))
    ).first()

def add_document_chunks(db: Session, document_id: str, chunks_data: List[dict]) -> List[DocumentChunk]:
    chunks = []
    for data in chunks_data:
        chunk = DocumentChunk(
            document_id=document_id,
            chunk_index=data.get("chunk_index"),
            page_number=data.get("page_number"),
            section_title=data.get("section_title"),
            content=data.get("content"),
            embedding_reference=f"{document_id}_{data.get('chunk_index')}"
        )
        chunks.append(chunk)
        db.add(chunk)
    db.commit()
    return chunks

def update_document_status(
    db: Session,
    document_id: str,
    status: str,
    page_count: int = 0,
    error_msg: str = None
) -> Optional[Document]:
    doc = db.query(Document).filter(Document.id == document_id).first()
    if doc:
        doc.processing_status = status
        if page_count > 0:
            doc.page_count = page_count
        if error_msg:
            doc.processing_error = error_msg
        if status == "indexed":
            doc.indexed_at = datetime.utcnow()
        db.commit()
        db.refresh(doc)
    return doc

def delete_document(db: Session, document_id: str) -> bool:
    doc = db.query(Document).filter(Document.id == document_id).first()
    if doc:
        db.delete(doc)
        db.commit()
        return True
    return False

def get_all_documents_count(db: Session) -> int:
    return db.query(Document).count()
