import os
from groq import Groq

_client = None

# Hint Whisper about expected content so it avoids hallucinating rare words
TRANSCRIPTION_PROMPT = (
    "This is a conversation with a voice assistant. "
    "The user is speaking clearly in English."
)


def _get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    return _client


async def transcribe_audio(file_bytes: bytes, filename: str = "audio.webm") -> str:
    client = _get_client()

    # Derive a supported extension so Groq identifies the format correctly
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "webm"
    safe_name = f"audio.{ext}"

    transcription = client.audio.transcriptions.create(
        file=(safe_name, file_bytes),
        model="whisper-large-v3-turbo",  # faster + equally accurate for short utterances
        language="en",                   # lock to English — avoids cross-language confusion
        prompt=TRANSCRIPTION_PROMPT,     # reduces hallucinations on short phrases
        response_format="text",
        temperature=0.0,                 # deterministic output
    )
    return transcription
