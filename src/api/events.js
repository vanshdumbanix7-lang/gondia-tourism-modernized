import { API_URL } from '../utils/auth.js'

export async function fetchEvents({ status, limit } = {}) {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (limit) params.set('limit', String(limit))
  const qs = params.toString()

  const res = await fetch(`${API_URL}/api/events${qs ? `?${qs}` : ''}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Could not load events')
  return data
}

export async function fetchEventBySlug(slug) {
  const res = await fetch(`${API_URL}/api/events/${encodeURIComponent(slug)}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Event not found')
  return data.event
}
