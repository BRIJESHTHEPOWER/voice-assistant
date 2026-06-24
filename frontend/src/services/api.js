const BASE = ''

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `Request failed: ${res.status}`)
  }
  return res
}

export async function transcribeAudio(audioBlob) {
  const ext = audioBlob.type.includes('ogg') ? 'ogg'
    : audioBlob.type.includes('mp4') ? 'mp4'
    : 'webm'
  const form = new FormData()
  form.append('file', audioBlob, `recording.${ext}`)
  const res = await request('/voice/transcribe', { method: 'POST', body: form })
  const data = await res.json()
  return data.transcript
}

export async function sendMessage(message) {
  const res = await request('/chat/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  })
  const data = await res.json()
  return data.response
}

export async function synthesizeSpeech(text, voice = 'af_heart') {
  const res = await request('/tts/synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice }),
  })
  const blob = await res.blob()
  return URL.createObjectURL(blob)
}

export async function clearHistory() {
  await request('/chat/history', { method: 'DELETE' })
}
