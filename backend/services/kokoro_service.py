import edge_tts

VOICES = {
    "en-US-JennyNeural",
    "en-US-GuyNeural",
    "en-US-AriaNeural",
    "en-GB-SoniaNeural",
    "en-GB-RyanNeural",
    "en-IN-NeerjaNeural",
}

DEFAULT_VOICE = "en-US-JennyNeural"


async def synthesize(text: str, voice: str = DEFAULT_VOICE) -> bytes:
    if voice not in VOICES:
        voice = DEFAULT_VOICE
    communicate = edge_tts.Communicate(text, voice)
    chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            chunks.append(chunk["data"])
    return b"".join(chunks)
