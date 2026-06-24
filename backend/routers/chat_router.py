from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.groq_service import chat, clear_history

router = APIRouter(prefix="/chat", tags=["chat"])


class ChatRequest(BaseModel):
    message: str


@router.post("/message")
async def send_message(request: ChatRequest):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    response = await chat(request.message)
    return {"response": response}


@router.delete("/history")
async def reset_history():
    clear_history()
    return {"status": "Conversation history cleared."}
