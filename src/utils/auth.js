// Central place for everything auth-related: storing the JWT, decoding it
// client-side to check expiry, and a fetch wrapper that attaches it.

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5200'

const AUTH_KEY = 'gt_auth'
const AUTH_EVENT = 'gt-auth-changed'

export function getAuth() {
  const raw = localStorage.getItem(AUTH_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function getToken() {
  return getAuth()?.token || null
}

export function getUser() {
  return getAuth()?.user || null
}

export function setAuth({ token, user }) {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ token, user }))
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function updateStoredUser(user) {
  const current = getAuth()
  if (!current) return
  localStorage.setItem(AUTH_KEY, JSON.stringify({ ...current, user }))
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function clearAuth() {
  localStorage.removeItem(AUTH_KEY)
  window.dispatchEvent(new Event(AUTH_EVENT))
}

// Decode a JWT payload without pulling in an extra dependency.
function decodeToken(token) {
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

export function isAdmin() {
  return isAuthenticated() && getUser()?.isAdmin === true
}

export function isAuthenticated() {
  const token = getToken()
  if (!token) return false
  const payload = decodeToken(token)
  if (!payload?.exp) return true
  return payload.exp * 1000 > Date.now()
}

// fetch() wrapper that attaches the Authorization header and clears
// stale auth automatically if the server says the token is invalid/expired.
export async function authFetch(path, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (res.status === 401) {
    clearAuth()
  }
  return res
}

export { AUTH_EVENT }
