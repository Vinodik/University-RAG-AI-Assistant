import os
import httpx
from typing import List, Dict, Any, Optional
from app.core.config import settings

def generate_rag_response(
    query: str,
    retrieved_chunks: List[Dict[str, Any]],
    conversation_history: List[Dict[str, str]] = None
) -> Dict[str, Any]:
    """
    Generates a grounded academic answer using Gemini API and retrieved context.
    Returns response text and source references.
    """
    api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")

    # Format context passages
    context_blocks = []
    permitted_sources = []

    for idx, chunk in enumerate(retrieved_chunks, start=1):
        doc_title = chunk.get("document_title", "University Document")
        page_num = chunk.get("page_number")
        section = chunk.get("section_title", "General")
        content = chunk.get("content", "").strip()
        doc_id = chunk.get("document_id")
        chunk_id = chunk.get("chunk_id")

        page_str = f"Page {page_num}" if page_num else "Section"
        block = f"--- SOURCE [{idx}]: {doc_title} ({page_str}, {section}) ---\n{content}"
        context_blocks.append(block)

        permitted_sources.append({
            "source_index": idx,
            "document_id": doc_id,
            "chunk_id": chunk_id,
            "document_title": doc_title,
            "page_number": page_num,
            "section_title": section,
            "excerpt": content[:300] + "..." if len(content) > 300 else content
        })

    context_text = "\n\n".join(context_blocks) if context_blocks else "NO RELEVANT UNIVERSITY DOCUMENTS FOUND."

    system_instruction = (
        "You are the official University RAG AI Assistant. Your role is to assist university students with accurate, "
        "factual academic information retrieved directly from official university documents.\n\n"
        "STRICT GROUNDING RULES:\n"
        "1. Base your answer ONLY on the provided SOURCE passages. Do not invent regulations, dates, fees, grades, or policies.\n"
        "2. For every factual claim or rule mentioned, cite the source clearly using the tag format `[Source N]` where N is the source index.\n"
        "3. If the provided sources do not contain enough information to answer the student's question, clearly state: "
        "\"Based on the official documents available, I could not find information regarding [topic]. Please contact the university academic office or upload the relevant document.\"\n"
        "4. Keep your tone professional, concise, empathetic, and academic.\n"
        "5. Distinguish facts explicitly stated from reasonable academic interpretations."
    )

    history_text = ""
    if conversation_history:
        recent_history = conversation_history[-4:]  # Last 2 turns
        formatted_history = []
        for msg in recent_history:
            role = "Student" if msg.get("role") == "user" else "Assistant"
            formatted_history.append(f"{role}: {msg.get('content')}")
        history_text = "\nPrior Conversation Context:\n" + "\n".join(formatted_history) + "\n"

    prompt = f"{system_instruction}\n\n{history_text}\nRETRIEVED OFFICIAL UNIVERSITY CONTEXT:\n{context_text}\n\nSTUDENT QUESTION: {query}\n\nACADEMIC RESPONSE:"

    if not api_key:
        # Fallback response if Gemini API Key is not configured yet
        if not retrieved_chunks:
            return {
                "answer": "Based on the official documents currently in the knowledge base, I could not find information regarding your query. Please upload the relevant university document (e.g. Syllabus, Circular, Regulation PDF) to receive an accurate answer.",
                "sources": []
            }

        fallback_answer = (
            f"Based on the retrieved university documents (e.g., *{permitted_sources[0]['document_title']}*):\n\n"
            f"{permitted_sources[0]['excerpt']}\n\n"
            f"*(Note: Configure `GEMINI_API_KEY` in `backend/.env` for full AI synthesis and reasoning).* [Source 1]"
        )
        return {
            "answer": fallback_answer,
            "sources": permitted_sources[:1]
        }

    try:
        # First try google-genai SDK if available
        try:
            from google import genai
            client = genai.Client(api_key=api_key)
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
            )
            answer_text = response.text
        except Exception:
            # Fallback direct REST API call to Google Gemini endpoint
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent?key={api_key}"
            payload = {
                "contents": [{"parts": [{"text": prompt}]}]
            }
            with httpx.Client(timeout=30.0) as http_client:
                res = http_client.post(url, json=payload)
                res.raise_for_status()
                data = res.json()
                answer_text = data["candidates"][0]["content"]["parts"][0]["text"]

        return {
            "answer": answer_text,
            "sources": permitted_sources
        }
    except Exception as e:
        print(f"Gemini API generation error: {e}")
        # Graceful fallback response on error
        if permitted_sources:
            fallback_text = (
                f"I found relevant passages in official document **{permitted_sources[0]['document_title']}** "
                f"(Page {permitted_sources[0]['page_number'] or 'N/A'}):\n\n"
                f"> \"{permitted_sources[0]['excerpt']}\"\n\n"
                f"[Source 1]"
            )
            return {
                "answer": fallback_text,
                "sources": permitted_sources
            }
        else:
            return {
                "answer": "I could not locate relevant information in the uploaded university documents to answer your question accurately.",
                "sources": []
            }
