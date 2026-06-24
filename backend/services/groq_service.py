import os
from groq import Groq

_client = None
_history: list[dict] = []

SYSTEM_PROMPT = (
    "You are a helpful voice assistant. Keep your responses concise and conversational "
    "— ideally two to four sentences — since they will be read aloud."
)


def _get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    return _client


async def chat(user_message: str) -> str:
    _history.append({"role": "user", "content": user_message})

    response = _get_client().chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "system", "content": SYSTEM_PROMPT}, *_history],
        max_tokens=300,
        temperature=0.7,
    )

    reply = response.choices[0].message.content
    _history.append({"role": "assistant", "content": reply})
    return reply


def clear_history() -> None:
    _history.clear()
