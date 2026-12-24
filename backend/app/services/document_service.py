import os
import hashlib
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from app.core.config import settings
from app.repositories import document_repo
from app.document_processing.extractor import extract_and_chunk_document
from app.rag.embeddings import generate_embeddings
from app.rag.vector_store import vector_store

def process_and_index_document(db: Session, document_id: str) -> bool:
    """
    Background/synchronous processing pipeline for document:
    1. Update status to 'processing'
    2. Extract text and create chunks
    3. Save chunks in SQLite
    4. Compute embeddings
    5. Add vectors to persistent VectorStore
    6. Update status to 'indexed'
    """
    doc = document_repo.get_document_by_id(db, document_id)
    if not doc:
        return False

    document_repo.update_document_status(db, document_id, "processing")

    try:
        # Extract and chunk
        extracted = extract_and_chunk_document(doc.storage_path, doc.file_type)
        page_count = extracted["page_count"]
        chunks = extracted["chunks"]

        if not chunks:
            document_repo.update_document_status(
                db, document_id, "failed", error_msg="No extractable text found in document."
            )
            return False

        # Save chunks in relational DB
        db_chunks = document_repo.add_document_chunks(db, document_id, chunks)

        # Prepare vector indexing payload
        chunk_texts = [c["content"] for c in chunks]
        embeddings = generate_embeddings(chunk_texts)

        vector_data = []
        for idx, c in enumerate(chunks):
            db_chunk = db_chunks[idx]
            vector_data.append({
                "document_id": doc.id,
                "owner_id": doc.owner_id,
                "chunk_id": db_chunk.id,
                "document_title": doc.title,
                "page_number": c.get("page_number"),
                "section_title": c.get("section_title"),
                "content": c.get("content")
            })

        # Add to local vector index
        vector_store.add_chunks(vector_data, embeddings)

        # Mark indexed
        document_repo.update_document_status(db, document_id, "indexed", page_count=page_count)
        return True

    except Exception as e:
        print(f"Error processing document {document_id}: {e}")
        document_repo.update_document_status(
            db, document_id, "failed", error_msg=str(e)
        )
        return False

def handle_document_upload(
    db: Session,
    file_bytes: bytes,
    filename: str,
    owner_id: Optional[str],
    is_shared: bool = False
) -> Dict[str, Any]:
    """
    Saves uploaded file safely, checks duplicate hash, creates DB record and indexes.
    """
    ext = os.path.splitext(filename)[1].lower().lstrip(".")
    if ext not in ["pdf", "docx", "txt"]:
        raise ValueError("Unsupported file type. Allowed formats: PDF, DOCX, TXT")

    content_hash = hashlib.sha256(file_bytes).hexdigest()

    effective_owner_id = None if is_shared else owner_id

    # Check for duplicate document
    existing = document_repo.get_document_by_hash(db, content_hash, effective_owner_id or "")
    if existing and existing.processing_status == "indexed":
        return {
            "document": existing,
            "duplicate": True,
            "message": "Document already uploaded and indexed."
        }

    # Save to disk with unique filename in UPLOAD_DIR
    doc_id_prefix = hashlib.md5((filename + str(effective_owner_id)).encode()).hexdigest()[:8]
    safe_filename = f"{doc_id_prefix}_{filename}"
    storage_path = os.path.join(settings.UPLOAD_DIR, safe_filename)

    with open(storage_path, "wb") as f:
        f.write(file_bytes)

    # Clean title
    title = os.path.splitext(filename)[0].replace("_", " ").title()

    # Create document record
    doc = document_repo.create_document(
        db=db,
        owner_id=effective_owner_id,
        title=title,
        original_filename=filename,
        storage_path=storage_path,
        file_type=ext,
        file_size=len(file_bytes),
        content_hash=content_hash
    )

    # Process and index synchronously
    process_and_index_document(db, doc.id)

    return {
        "document": doc,
        "duplicate": False,
        "message": "Document uploaded and indexed successfully."
    }

def delete_document_completely(db: Session, document_id: str) -> bool:
    doc = document_repo.get_document_by_id(db, document_id)
    if not doc:
        return False

    # Remove file from disk
    if os.path.exists(doc.storage_path):
        try:
            os.remove(doc.storage_path)
        except Exception as e:
            print(f"Error deleting file {doc.storage_path}: {e}")

    # Remove vectors from vector_store
    vector_store.delete_document_chunks(document_id)

    # Remove from DB
    return document_repo.delete_document(db, document_id)
