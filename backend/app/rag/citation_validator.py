import re
from typing import List, Dict, Any

def validate_and_extract_citations(answer_text: str, available_sources: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Parses citation tags like [Source 1], [Source 2] from answer_text
    and validates them against available_sources.
    Returns list of valid source citation dicts.
    """
    if not available_sources:
        return []

    source_map = {src["source_index"]: src for src in available_sources if "source_index" in src}

    # Extract source numbers referenced in text e.g. [Source 1], [Source 2]
    found_indices = re.findall(r'\[Source\s+(\d+)\]', answer_text, re.IGNORECASE)

    validated_sources = []
    seen = set()

    for idx_str in found_indices:
        idx = int(idx_str)
        if idx in source_map and idx not in seen:
            seen.add(idx)
            validated_sources.append(source_map[idx])

    # If answer cited facts without explicit tags or no tags found, attach top retrieved sources
    if not validated_sources and available_sources:
        validated_sources = available_sources[:3]

    return validated_sources
