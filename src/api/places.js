import { API_URL } from '../utils/auth.js'

// Thin fetch wrappers around the public /api/places endpoints. These
// replace the synchronous getPlaceBySlug/getPlacesByCategory/getRelatedPlaces
// helpers that used to read straight from src/data/places.js.

export async function fetchPlaces({ category, exclude, limit } = {}) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (exclude) params.set('exclude', exclude)
  if (limit) params.set('limit', String(limit))
  const qs = params.toString()

  const res = await fetch(`${API_URL}/api/places${qs ? `?${qs}` : ''}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Could not load places')
  return data.places
}

export async function fetchPlaceBySlug(slug) {
  const res = await fetch(`${API_URL}/api/places/${encodeURIComponent(slug)}`)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Place not found')
  return data.place
}

export async function fetchRelatedPlaces(place, count = 3) {
  if (!place) return []
  return fetchPlaces({ category: place.category, exclude: place.slug, limit: count })
}
