# Voice Assistant — Full-Stack AI Voice Conversation App

A full-stack voice assistant that records your speech, transcribes it with **Whisper** (via Groq), sends it to **Llama 3.3 70B** (via Groq), and speaks the response aloud using **Edge TTS** — all through a clean React UI.

```
User speaks → Whisper STT (Groq) → Llama 3.3 70B (Groq) → Edge TTS → Audio playback
```

---

## Features

- **Speech-to-Text** — Whisper Large v3 Turbo via Groq API transcribes spoken audio in real time
- **LLM Chat** — Llama 3.3 70B responds conversationally (concise 2–4 sentence replies optimized for voice)
- **Text-to-Speech** — Microsoft Edge TTS (`edge-tts`) synthesizes the reply into MP3 audio
- **6 Neural Voices** — Choose from US, UK, and Indian English voices
- **Conversation History** — Full multi-turn context maintained server-side per session
- **Clear History** — Reset conversation with one click
- **Smart Recording** — `useVoiceRecorder` hook uses MediaRecorder with echo cancellation, noise suppression, and auto-gain at 16kHz mono (Whisper's native sample rate)
- **Best Format Detection** — Automatically picks the best supported audio codec (`webm/opus`, `ogg/opus`, `mp4`)
- **Status Feedback** — UI shows Listening → Transcribing → Thinking → Speaking states

---

## Project Structure

```
voice-assistant/
├── backend/
│   ├── main.py                  # FastAPI app entry point — registers all routers
│   ├── requirements.txt         # Python dependencies
│   ├── .env                     # GROQ_API_KEY (not committed — see .env.example)
│   ├── .env.example             # Safe template for environment variables
│   ├── routers/
│   │   ├── voice_router.py      # POST /voice/transcribe — audio upload → transcript
│   │   ├── tts_router.py        # POST /tts/synthesize — text → MP3 stream
│   │   └── chat_router.py       # POST /chat/message, DELETE /chat/history
│   └── services/
│       ├── whisper_service.py   # Groq Whisper Large v3 Turbo — STT
│       ├── groq_service.py      # Groq Llama 3.3 70B — LLM chat with history
│       └── kokoro_service.py    # Edge TTS — neural voice synthesis
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── main.jsx
        ├── components/
        │   └── VoiceAssistant.jsx   # Main UI — mic button, chat log, audio playback
        ├── hooks/
        │   └── useVoiceRecorder.js  # MediaRecorder wrapper (start/stop, blob output)
        └── services/
            └── api.js               # Axios/fetch wrappers for all backend endpoints
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| STT | Whisper Large v3 Turbo via Groq API |
| LLM | Llama 3.3 70B Versatile via Groq API |
| TTS | Microsoft Edge TTS (`edge-tts`) |
| Backend | Python, FastAPI |
| Frontend | React 19, Vite |
| Audio Recording | MediaRecorder API (`useVoiceRecorder` hook) |

---

## Available Voices (Edge TTS)

| Voice ID | Description |
|----------|-------------|
| `en-US-JennyNeural` | US English Female (default) |
| `en-US-GuyNeural` | US English Male |
| `en-US-AriaNeural` | US English Female |
| `en-GB-SoniaNeural` | British English Female |
| `en-GB-RyanNeural` | British English Male |
| `en-IN-NeerjaNeural` | Indian English Female |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/voice/transcribe` | Upload audio file → returns transcript text |
| `POST` | `/chat/message` | Send text message → returns LLM reply |
| `DELETE` | `/chat/history` | Clear conversation history |
| `POST` | `/tts/synthesize` | Text + voice → streams MP3 audio |
| `GET` | `/tts/voices` | List available voices and default |
| `GET` | `/health` | Health check |

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- A free [Groq API key](https://console.groq.com)

---

### Backend Setup

#### 1. Navigate to backend and create virtual environment

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
```

#### 2. Install dependencies

```bash
pip install -r requirements.txt
```

#### 3. Configure your API key

```bash
cp .env.example .env
```

Edit `.env` and add your Groq API key:

```
GROQ_API_KEY=your_groq_api_key_here
```

Get a free key at [https://console.groq.com](https://console.groq.com)

#### 4. Start the backend

```bash
python main.py
```

Backend runs at `http://localhost:8000` — Swagger UI at `http://localhost:8000/docs`

---

### Frontend Setup

#### 1. Navigate to frontend and install dependencies

```bash
cd frontend
npm install
```

#### 2. Start the dev server

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Usage

1. Open `http://localhost:5173` in your browser
2. Click the **microphone button** — allow microphone permission when prompted
3. Speak your message, then click the button again to stop
4. Watch the status: **Listening → Transcribing → Thinking → Speaking**
5. The assistant's reply is displayed and played aloud automatically
6. Click **Clear** to reset the conversation history

---

## Requirements

### Backend
```
fastapi>=0.115.0
uvicorn[standard]>=0.30.0
python-multipart>=0.0.9
python-dotenv>=1.0.1
groq>=0.11.0
edge-tts>=6.1.9
```

### Frontend
```
react
react-dom
vite
```

---

## License

This project is open-source and available under the [MIT License](LICENSE).
