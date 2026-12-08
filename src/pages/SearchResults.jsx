import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { CATEGORY_META } from '../data/categoryMeta.js'
import { fetchPlaces } from '../api/places.js'
import { fetchHotels } from '../api/hotels.js'
import { resolveImg } from '../utils/image.js'
import '../styles/search.css'

function matches(text, q) {
  return text?.toLowerCase().includes(q)
}

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [inputValue, setInputValue] = useState(initialQuery)

  const [places, setPlaces] = useState(null)
  const [hotels, setHotels] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    setError('')
    Promise.all([fetchPlaces(), fetchHotels()])
      .then(([placesData, hotelsData]) => {
        setPlaces(placesData)
        setHotels(hotelsData)
      })
      .catch((err) => setError(err.message || 'Could not load search data.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const q = (searchParams.get('q') || '').trim().toLowerCase()

  const placeResults = useMemo(() => {
    if (!q || !places) return []
    return places.filter(
      (p) =>
        matches(p.name, q) ||
        matches(p.tagline, q) ||
        matches(p.summary, q) ||
        matches(CATEGORY_META[p.category]?.label, q)
    )
  }, [q, places])

  const hotelResults = useMemo(() => {
    if (!q || !hotels) return []
    return hotels.filter(
      (h) => matches(h.name, q) || matches(h.tagline, q) || matches(h.summary, q)
    )
  }, [q, hotels])

  const totalResults = placeResults.length + hotelResults.length

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = inputValue.trim()
    if (trimmed) setSearchParams({ q: trimmed })
  }

  return (
    <div className="gt-search">
      <SeoHead
        title={q ? `Search: ${q}` : 'Search Gondia Tourism'}
        description="Search tourist attractions, waterfalls, wildlife sanctuaries, fun parks and hotels in Gondia, Maharashtra."
        path="/search"
        noindex
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <div className="search-header">
        <h1>Search Gondia Tourism</h1>
        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="search"
            placeholder="Try 'waterfall', 'lake view', 'safari'..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="search-body">
        {loading && <LoadingState label="Loading search data..." />}
        {!loading && error && <ErrorState message={error} onRetry={load} />}

        {!loading && !error && (
          <>
            {!q && (
              <p className="search-hint">Start typing above to search waterfalls, wildlife spots, fun parks and hotels across Gondia.</p>
            )}

            {q && totalResults === 0 && (
              <div className="search-empty">
                <p>No results for "<strong>{q}</strong>".</p>
                <p className="search-empty-sub">Try a broader term like "waterfall", "wildlife" or "hotel".</p>
              </div>
            )}

            {q && totalResults > 0 && (
              <p className="search-count">{totalResults} result{totalResults !== 1 ? 's' : ''} for "<strong>{q}</strong>"</p>
            )}

            {placeResults.length > 0 && (
              <section className="search-section">
                <h2>Tourism Places</h2>
                <div className="search-grid">
                  {placeResults.map((p) => (
                    <Link to={`/place/${p.slug}`} className="search-card" key={p.slug}>
                      <img src={resolveImg(p.heroImg)} alt={p.name} loading="lazy" />
                      <div className="search-card-body">
                        <span className="search-card-tag">{CATEGORY_META[p.category]?.emoji} {CATEGORY_META[p.category]?.label}</span>
                        <h3>{p.name}</h3>
                        <p>{p.summary}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {hotelResults.length > 0 && (
              <section className="search-section">
                <h2>Hotels</h2>
                <div className="search-grid">
                  {hotelResults.map((h) => (
                    <Link to={`/hotel/${h.slug}`} className="search-card" key={h.slug}>
                      <img src={resolveImg(h.heroImg)} alt={h.name} loading="lazy" />
                      <div className="search-card-body">
                        <span className="search-card-tag">🏨 Hotel · ★ {h.rating}</span>
                        <h3>{h.name}</h3>
                        <p>{h.summary}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <Footer text="© 2026 Gondia Tourism | Search" />
    </div>
  )
}
