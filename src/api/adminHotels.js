import { authFetch } from '../utils/auth.js'

// Admin CRUD wrappers around /api/admin/hotels — all requests carry the
// admin JWT via authFetch (see src/utils/auth.js).

export async function adminListHotels() {
  const res = await authFetch('/api/admin/hotels')
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Could not load hotels')
  return data.hotels
}

export async function adminGetHotel(id) {
  const res = await authFetch(`/api/admin/hotels/${id}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Hotel not found')
  return data.hotel
}

export async function adminCreateHotel(payload) {
  const res = await authFetch('/api/admin/hotels', { method: 'POST', body: JSON.stringify(payload) })
  return res.json()
}

export async function adminUpdateHotel(id, payload) {
  const res = await authFetch(`/api/admin/hotels/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  return res.json()
}

export async function adminDeleteHotel(id) {
  const res = await authFetch(`/api/admin/hotels/${id}`, { method: 'DELETE' })
  return res.json()
}
