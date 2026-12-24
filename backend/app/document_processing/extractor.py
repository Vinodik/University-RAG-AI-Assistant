import os
from typing import Dict, Any, List
from app.document_processing.pdf_parser import parse_pdf
from app.document_processing.docx_parser import parse_docx
from app.document_processing.txt_parser import parse_txt
from app.document_processing.chunker import chunk_document_pages

def extract_and_chunk_document(file_path: str, file_type: str) -> Dict[str, Any]:
    """
    Extracts text and metadata based on file_type ('pdf', 'docx', 'txt') and creates chunks.
    """
    ext = file_type.lower().lstrip(".")

    if ext == "pdf":
        parsed = parse_pdf(file_path)
    elif ext in ["docx", "doc"]:
        parsed = parse_docx(file_path)
    elif ext == "txt":
        parsed = parse_txt(file_path)
    else:
        raise ValueError(f"Unsupported file format: {file_type}")

    chunks = chunk_document_pages(parsed["pages"])

    return {
        "page_count": parsed["page_count"],
        "chunks": chunks
    }
