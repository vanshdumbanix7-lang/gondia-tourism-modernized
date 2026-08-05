import { authFetch } from '../utils/auth.js'

// Admin CRUD wrappers around /api/admin/places — all requests carry the
// admin JWT via authFetch (see src/utils/auth.js).

export async function adminListPlaces() {
  const res = await authFetch('/api/admin/places')
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Could not load places')
  return data.places
}

export async function adminGetPlace(id) {
  const res = await authFetch(`/api/admin/places/${id}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Place not found')
  return data.place
}

export async function adminCreatePlace(payload) {
  const res = await authFetch('/api/admin/places', { method: 'POST', body: JSON.stringify(payload) })
  return res.json()
}

export async function adminUpdatePlace(id, payload) {
  const res = await authFetch(`/api/admin/places/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  return res.json()
}

export async function adminDeletePlace(id) {
  const res = await authFetch(`/api/admin/places/${id}`, { method: 'DELETE' })
  return res.json()
}
