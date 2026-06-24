from fastapi import APIRouter, File, HTTPException, UploadFile

from services.whisper_service import transcribe_audio

router = APIRouter(prefix="/voice", tags=["voice"])


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an audio file.")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Audio file is empty.")

    transcript = await transcribe_audio(content, file.filename or "audio.webm")
    return {"transcript": transcript}
