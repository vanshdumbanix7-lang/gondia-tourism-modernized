import { API_URL } from './auth.js'

// Place/Hotel image fields can hold either a full external URL (e.g. an
// Unsplash link pasted into the admin panel) or a path served by our own
// backend (e.g. "/uploads/seed/waterfall.jpg" from the seed script, or a
// future upload). This resolves the second kind into an absolute URL so
// <img src> works regardless of which port the frontend is served from.
export function resolveImg(url) {
  if (!url) return ''
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:')) return url
  if (url.startsWith('/')) return `${API_URL}${url}`
  return url
}
