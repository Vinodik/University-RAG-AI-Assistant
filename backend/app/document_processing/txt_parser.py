from typing import Dict, Any

def parse_txt(file_path: str) -> Dict[str, Any]:
    """
    Parses a plain text file into pages/sections.
    """
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()

    lines = [line.strip() for line in content.splitlines() if line.strip()]

    # 400 words ~ 1 page representation
    words_per_page = 400
    total_words = 0
    pages_data = []

    current_page_num = 1
    current_page_lines = []
    current_heading = "General Notice / Content"

    for line in lines:
        if len(line) < 60 and (line.isupper() or line.startswith("#") or line.endswith(":")):
            current_heading = line.lstrip("#").strip()

        words = len(line.split())
        total_words += words
        current_page_lines.append(line)

        if total_words >= current_page_num * words_per_page:
            pages_data.append({
                "page_number": current_page_num,
                "text": "\n".join(current_page_lines),
                "section_title": current_heading
            })
            current_page_num += 1
            current_page_lines = []

    if current_page_lines:
        pages_data.append({
            "page_number": current_page_num,
            "text": "\n".join(current_page_lines),
            "section_title": current_heading
        })

    return {
        "page_count": max(current_page_num, len(pages_data), 1),
        "pages": pages_data
    }
