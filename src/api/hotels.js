import { API_URL } from '../utils/auth.js'

// Thin fetch wrappers around the public /api/hotels endpoints. These
// replace the synchronous getHotelBySlug/getRelatedHotels helpers that
// used to read straight from src/data/hotels.js.

export async function fetchHotels({ exclude, limit } = {}) {
  const params = new URLSearchParams()
  if (exclude) params.set('exclude', exclude)
  if (limit) params.set('limit', String(limit))
  const qs = params.toString()

  const res = await fetch(`${API_URL}/api/hotels${qs ? `?${qs}` : ''}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Could not load hotels')
  return data.hotels
}

export async function fetchHotelBySlug(slug) {
  const res = await fetch(`${API_URL}/api/hotels/${encodeURIComponent(slug)}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Hotel not found')
  return data.hotel
}

export async function fetchRelatedHotels(hotel, count = 3) {
  if (!hotel) return []
  return fetchHotels({ exclude: hotel.slug, limit: count })
}
