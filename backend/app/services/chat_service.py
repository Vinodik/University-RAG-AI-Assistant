from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.repositories import conversation_repo, message_repo
from app.rag.embeddings import generate_query_embedding
from app.rag.vector_store import vector_store
from app.rag.gemini_client import generate_rag_response
from app.rag.citation_validator import validate_and_extract_citations
from app.core.config import settings

def process_chat_message(
    db: Session,
    user_id: str,
    message_text: str,
    conversation_id: Optional[str] = None,
    document_ids: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Core RAG Chat Workflow:
    1. Get or create conversation
    2. Save user message
    3. Generate query embedding & retrieve relevant chunks
    4. Pass context to Gemini
    5. Save assistant message and citation sources
    """
    # 1. Conversation setup
    if conversation_id:
        conv = conversation_repo.get_conversation_by_id(db, conversation_id, user_id)
        if not conv:
            raise ValueError("Conversation not found or access denied.")
    else:
        # Create new conversation with auto-generated title snippet
        title_snippet = message_text[:40].strip() + ("..." if len(message_text) > 40 else "")
        conv = conversation_repo.create_conversation(db, user_id=user_id, title=title_snippet)

    # If first message in an existing 'New Conversation', auto update title
    existing_messages = message_repo.get_conversation_messages(db, conv.id)
    if len(existing_messages) == 0 and conv.title == "New Conversation":
        new_title = message_text[:40].strip() + ("..." if len(message_text) > 40 else "")
        conversation_repo.update_conversation_title(db, conv.id, new_title)

    # 2. Save User Message
    user_msg = message_repo.create_message(
        db=db,
        conversation_id=conv.id,
        role="user",
        content=message_text,
        status="completed"
    )

    # 3. Vector Retrieval
    query_vector = generate_query_embedding(message_text)
    retrieved_chunks = vector_store.search(
        query_vector=query_vector,
        top_k=settings.MAX_RETRIEVED_CHUNKS,
        user_id=user_id,
        document_ids=document_ids,
        similarity_threshold=settings.SIMILARITY_THRESHOLD
    )

    # Form history context for follow-up questions
    history_records = [
        {"role": msg.role, "content": msg.content}
        for msg in existing_messages[-6:]  # last 3 turns
    ]

    # 4. Generate AI Answer using Gemini
    rag_result = generate_rag_response(
        query=message_text,
        retrieved_chunks=retrieved_chunks,
        conversation_history=history_records
    )

    answer_text = rag_result["answer"]
    raw_sources = rag_result["sources"]

    # 5. Citation Validation
    validated_sources = validate_and_extract_citations(answer_text, raw_sources)

    # 6. Save Assistant Message and Sources
    assistant_msg = message_repo.create_message(
        db=db,
        conversation_id=conv.id,
        role="assistant",
        content=answer_text,
        status="completed"
    )

    if validated_sources:
        message_repo.add_message_sources(db, assistant_msg.id, validated_sources)

    return {
        "conversation_id": conv.id,
        "message_id": assistant_msg.id,
        "content": answer_text,
        "sources": validated_sources
    }
