import { API_URL } from '../utils/auth.js'

export async function sendChatMessage(messages) {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  })
  const data = await res.json()
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Could not reach the assistant right now.')
  }
  return data
}
