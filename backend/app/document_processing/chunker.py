import re
from typing import List, Dict, Any
from app.core.config import settings

def chunk_document_pages(pages: List[Dict[str, Any]], chunk_size: int = None, chunk_overlap: int = None) -> List[Dict[str, Any]]:
    """
    Splits page text into overlapping semantic chunks with metadata preservation.
    """
    c_size = chunk_size or settings.CHUNK_SIZE
    c_overlap = chunk_overlap or settings.CHUNK_OVERLAP

    chunks = []
    chunk_global_index = 0

    for page in pages:
        page_num = page.get("page_number")
        section_title = page.get("section_title") or f"Page {page_num}"
        text = page.get("text", "").strip()

        if not text:
            continue

        # Split into sentences or paragraphs first
        paragraphs = re.split(r'\n+', text)
        current_chunk_words = []
        current_len = 0

        for para in paragraphs:
            para_len = len(para)

            if current_len + para_len <= c_size:
                current_chunk_words.append(para)
                current_len += para_len + 1
            else:
                if current_chunk_words:
                    chunk_text = "\n".join(current_chunk_words)
                    chunks.append({
                        "chunk_index": chunk_global_index,
                        "page_number": page_num,
                        "section_title": section_title,
                        "content": chunk_text
                    })
                    chunk_global_index += 1

                # Overlap calculation: keep last paragraph if it fits within overlap
                overlap_text = []
                overlap_len = 0
                for prev_para in reversed(current_chunk_words):
                    if overlap_len + len(prev_para) <= c_overlap:
                        overlap_text.insert(0, prev_para)
                        overlap_len += len(prev_para) + 1
                    else:
                        break

                current_chunk_words = overlap_text + [para]
                current_len = sum(len(p) for p in current_chunk_words) + len(current_chunk_words)

        if current_chunk_words:
            chunk_text = "\n".join(current_chunk_words)
            chunks.append({
                "chunk_index": chunk_global_index,
                "page_number": page_num,
                "section_title": section_title,
                "content": chunk_text
            })
            chunk_global_index += 1

    return chunks
