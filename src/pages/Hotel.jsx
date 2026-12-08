import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { fetchHotels } from '../api/hotels.js'
import { resolveImg } from '../utils/image.js'
import '../styles/hotel.css'

const SORTS = {
  featured: { label: 'Featured', fn: null },
  'price-asc': { label: 'Price: Low to High', fn: (a, b) => priceValue(a) - priceValue(b) },
  'price-desc': { label: 'Price: High to Low', fn: (a, b) => priceValue(b) - priceValue(a) },
  rating: { label: 'Top Rated', fn: (a, b) => b.rating - a.rating },
}

function priceValue(hotel) {
  return Number((hotel.priceRange || '').replace(/[^\d]/g, '')) || 0
}

export default function Hotel() {
  const [hotels, setHotels] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')

  const load = () => {
    setLoading(true)
    setError('')
    fetchHotels()
      .then((data) => setHotels(data))
      .catch((err) => setError(err.message || 'Could not load hotels.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const filtered = useMemo(() => {
    if (!hotels) return []
    let list = hotels
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          (h.tagline || '').toLowerCase().includes(q) ||
          (h.summary || '').toLowerCase().includes(q)
      )
    }
    const sortFn = SORTS[sort]?.fn
    return sortFn ? [...list].sort(sortFn) : list
  }, [hotels, query, sort])

  return (
    <div className="gt-hotel">
      <SeoHead
        title="Hotels & Stays in Gondia"
        description="Browse comfortable hotels and stays in Gondia, Maharashtra with price ranges, ratings, amenities and contact details."
        path="/hotel"
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <div className="header">
        <h1>Hotels in Gondia</h1>
        <p>Find comfortable stays for your trip</p>
      </div>

      {loading && <LoadingState label="Loading hotels..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          <div className="hotel-toolbar">
            <input
              type="search"
              className="hotel-search-input"
              placeholder="Search hotels by name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="hotel-sort-select">
              {Object.entries(SORTS).map(([key, s]) => (
                <option value={key} key={key}>{s.label}</option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className="hotel-empty">No hotels match "{query}". Try a different search.</p>
          ) : (
            <div className="hotel-container">
              {filtered.map((hotel, i) => (
                <Link
                  to={`/hotel/${hotel.slug}`}
                  className="hotel-card"
                  key={hotel.slug}
                  style={{ '--i': i }}
                >
                  <div className="hotel-media">
                    <img src={resolveImg(hotel.heroImg)} alt={hotel.name} loading="lazy" />
                    <span className="hotel-rating-badge">★ {hotel.rating}</span>
                    <span className="hotel-price-badge">
                      {hotel.priceRange}
                      <small>/ {(hotel.priceUnit || '').replace('per ', '')}</small>
                    </span>
                  </div>
                  <div className="hotel-content">
                    <h2>{hotel.name}</h2>
                    <p>{hotel.tagline}</p>
                    <div className="hotel-card-footer">
                      <span className="hotel-reviews">{hotel.reviewCount} reviews</span>
                      <span className="hotel-view-link">View details →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}

      <Footer text="© 2026 Gondia Tourism | Hotels" />
    </div>
  )
}
