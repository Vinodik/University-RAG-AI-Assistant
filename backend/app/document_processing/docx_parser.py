import docx
from typing import Dict, Any

def parse_docx(file_path: str) -> Dict[str, Any]:
    """
    Parses a DOCX document using python-docx.
    Extracts paragraphs and headings into structured section/page blocks.
    """
    doc = docx.Document(file_path)
    paragraphs = []
    current_heading = "Document Content"

    # We estimate 1 page ~ 500 words for DOCX representation
    words_per_page = 400
    total_words = 0
    pages_data = []

    current_page_num = 1
    current_page_text = []

    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            continue

        if para.style.name.startswith("Heading"):
            current_heading = text

        words = len(text.split())
        total_words += words

        current_page_text.append(text)

        if total_words >= current_page_num * words_per_page:
            pages_data.append({
                "page_number": current_page_num,
                "text": "\n".join(current_page_text),
                "section_title": current_heading
            })
            current_page_num += 1
            current_page_text = []

    if current_page_text:
        pages_data.append({
            "page_number": current_page_num,
            "text": "\n".join(current_page_text),
            "section_title": current_heading
        })

    page_count = max(current_page_num, len(pages_data), 1)

    return {
        "page_count": page_count,
        "pages": pages_data
    }
