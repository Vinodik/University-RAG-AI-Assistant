import pymupdf as fitz
from typing import List, Dict, Any

def parse_pdf(file_path: str) -> Dict[str, Any]:
    """
    Parses a PDF document using PyMuPDF.
    Returns page count and structured list of page texts with metadata.
    """
    doc = fitz.open(file_path)
    page_count = len(doc)
    pages_data = []

    for page_num in range(page_count):
        page = doc[page_num]
        text = page.get_text("text") or ""

        # Clean text basic whitespace
        cleaned_text = "\n".join([line.strip() for line in text.splitlines() if line.strip()])

        # Simple heading heuristic: line with short length and uppercase or ending without period
        lines = cleaned_text.split("\n")
        current_heading = None
        for line in lines[:3]:
            if len(line) < 60 and (line.isupper() or line.istitle()):
                current_heading = line
                break

        pages_data.append({
            "page_number": page_num + 1,
            "text": cleaned_text,
            "section_title": current_heading
        })

    doc.close()
    return {
        "page_count": page_count,
        "pages": pages_data
    }
