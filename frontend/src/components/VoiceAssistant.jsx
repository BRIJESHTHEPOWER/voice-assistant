import { useCallback, useRef, useState } from 'react'

import { clearHistory, sendMessage, synthesizeSpeech, transcribeAudio } from '../services/api'
import { useVoiceRecorder } from '../hooks/useVoiceRecorder'

export default function VoiceAssistant() {
  const [messages, setMessages] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [statusMsg, setStatusMsg] = useState('Tap the mic to start')
  const audioRef = useRef(null)

  const { isRecording, error: micError, startRecording, stopRecording } = useVoiceRecorder()

  const addMessage = (role, content) =>
    setMessages((prev) => [...prev, { role, content }])

  const playAudio = async (text) => {
    const url = await synthesizeSpeech(text)
    if (audioRef.current) {
      audioRef.current.src = url
      audioRef.current.load()
      await audioRef.current.play().catch(() => {})
    }
  }

  const handleMicClick = useCallback(async () => {
    if (isRecording) {
      setStatusMsg('Transcribing…')
      setIsProcessing(true)
      const blob = await stopRecording()

      try {
        const transcript = await transcribeAudio(blob)
        if (!transcript?.trim()) {
          setStatusMsg('Didn\'t catch that. Try again.')
          setIsProcessing(false)
          return
        }

        addMessage('user', transcript)
        setStatusMsg('Thinking…')

        const reply = await sendMessage(transcript)
        addMessage('assistant', reply)

        setStatusMsg('Speaking…')
        await playAudio(reply)
        setStatusMsg('Tap the mic to start')
      } catch (err) {
        addMessage('assistant', `Something went wrong: ${err.message}`)
        setStatusMsg('Tap the mic to start')
      } finally {
        setIsProcessing(false)
      }
    } else {
      setStatusMsg('Listening…')
      await startRecording()
    }
  }, [isRecording, startRecording, stopRecording])

  const handleClear = async () => {
    await clearHistory()
    setMessages([])
    setStatusMsg('Tap the mic to start')
  }

  const ringState = isProcessing ? 'processing' : isRecording ? 'listening' : ''

  return (
    <>
      <header className="ga-header">
        <span className="ga-logo">Voice<span>AI</span></span>
        <button
          className="clear-btn"
          onClick={handleClear}
          disabled={isProcessing || messages.length === 0}
        >
          Clear
        </button>
      </header>

      {micError && <div className="error-banner">{micError}</div>}

      {messages.length === 0 ? (
        <div className="empty-state">
          <p>Hi, how can I help?</p>
          <small>Tap the microphone and speak</small>
        </div>
      ) : (
        <div className="conversation">
          {messages.map((msg, i) => (
            <div key={i} className={`bubble ${msg.role}`}>
              <span className="bubble-label">{msg.role === 'user' ? 'You' : 'Assistant'}</span>
              <div className="bubble-text">{msg.content}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mic-area">
        <div className={`mic-ring ${ringState}`}>
          <button
            className="mic-btn"
            onClick={handleMicClick}
            disabled={isProcessing}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {!isProcessing && (isRecording ? '⏹' : '🎙')}
          </button>
        </div>
        <p className="status-text">{statusMsg}</p>
      </div>

      <audio ref={audioRef} className="audio-player" />
    </>
  )
}
