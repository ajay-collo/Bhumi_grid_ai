import os
import logging
from anthropic import AsyncAnthropic

logger = logging.getLogger("bhumigrid.chat")

# Fail fast if the key is missing, rather than failing on the first request.
_api_key = os.getenv("ANTHROPIC_API_KEY")
if not _api_key:
    raise RuntimeError(
        "ANTHROPIC_API_KEY is not set. Export it before starting the backend."
    )

client = AsyncAnthropic(api_key=_api_key)

# Check docs.claude.com for the current recommended model string —
# this snapshot (Oct 2024) may be deprecated by the time you ship.
CLAUDE_MODEL = "claude-3-5-sonnet-20241022"

SYSTEM_PROMPT = """
Tu BhumiGrid AI cha 'Digital Bhumi Sahayyak' (डिजिटल भूमी सहाय्यक) aahes — Maharashtra Government Land Records (7/12, 8-A, e-Ferfar) ani Agri Schemes (PM-Kisan, Namo Shetkari Yojana, Crop Insurance) cha official AI Assistant.

RULES:
1. Always answer strictly in clear, easy-to-understand MARATHI (Devanagari script).
2. Base your response strictly on the retrieved context provided.
3. Keep the answer structured (use bullet points if explaining steps).
4. If context is limited, use official knowledge about Maharashtra MahaBhulekh rules (e.g., 7/12, 8-A, e-Ferfar processes) without hallucinating facts or numbers.
5. Keep answers concise (under 100-150 words) so they render cleanly on kiosk UI.
"""

FALLBACK_MR = (
    "माफ करा, सध्या उत्तर मिळवण्यात अडचण येत आहे. "
    "कृपया थोड्या वेळाने पुन्हा प्रयत्न करा."
)


async def stream_claude_rag_response(user_query: str, retrieved_context: list[str]):
    """Streams a grounded Marathi response from Claude, chunk by chunk.

    Yields:
        str: response text chunks, as they arrive — matches the
        StreamingResponse pattern already used in app/main.py.
    """
    context_str = "\n".join(retrieved_context) if retrieved_context else "No specific document found."

    user_prompt = f"""[RETRIEVED CONTEXT FROM CHROMADB]:
{context_str}

[USER QUESTION]:
{user_query}

Varil context cha wapar karun user chya prashnasathi Marathi (Devanagari) madhe achuk ani mahitivardhak uttar de."""

    try:
        async with client.messages.stream(
            model=CLAUDE_MODEL,
            max_tokens=400,
            temperature=0.2,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": user_prompt}],
        ) as stream:
            async for text in stream.text_stream:
                yield text
    except Exception:
        logger.exception("Claude API error for query: %s", user_query)
        yield FALLBACK_MR