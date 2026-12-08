import { authFetch } from '../utils/auth.js'

export async function adminListEvents() {
  const res = await authFetch('/api/admin/events')
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Could not load events')
  return data.events
}

export async function adminCreateEvent(payload) {
  const res = await authFetch('/api/admin/events', { method: 'POST', body: JSON.stringify(payload) })
  return res.json()
}

export async function adminUpdateEvent(id, payload) {
  const res = await authFetch(`/api/admin/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  return res.json()
}

export async function adminDeleteEvent(id) {
  const res = await authFetch(`/api/admin/events/${id}`, { method: 'DELETE' })
  return res.json()
}
