import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authFetch, isAuthenticated } from '../utils/auth.js'
import '../styles/favorite.css'

/**
 * Heart-shaped save/unsave button, backed by the protected
 * /api/favorites endpoint. Works for both places and hotels —
 * pass a unique favoriteKey like "place:godri-waterfall" or
 * "hotel:hotel-green-park".
 */
export default function FavoriteButton({ favoriteKey, label = 'Save' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const loggedIn = isAuthenticated()

  useEffect(() => {
    if (!loggedIn) return
    let cancelled = false
    authFetch('/api/favorites')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.success) {
          setSaved(data.favorites.includes(favoriteKey))
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [favoriteKey, loggedIn])

  const handleClick = async () => {
    if (!loggedIn) {
      navigate('/signin', { state: { from: location.pathname } })
      return
    }
    setLoading(true)
    try {
      const res = await authFetch(`/api/favorites/${encodeURIComponent(favoriteKey)}`, {
        method: 'POST',
      })
      const data = await res.json()
      if (data.success) {
        setSaved(data.favorites.includes(favoriteKey))
      }
    } catch {
      // silently ignore — button state just won't change
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      className={`gt-favorite-btn${saved ? ' is-saved' : ''}`}
      onClick={handleClick}
      disabled={loading}
      aria-pressed={saved}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
      {saved ? 'Saved' : label}
    </button>
  )
}
