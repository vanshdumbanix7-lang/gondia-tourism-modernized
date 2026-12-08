import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { fetchPlaces } from '../api/places.js'
import { resolveImg } from '../utils/image.js'
import '../styles/funparks.css'

export default function FunParks() {
  const [parks, setParks] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    setError('')
    fetchPlaces({ category: 'funparks' })
      .then((data) => setParks(data))
      .catch((err) => setError(err.message || 'Could not load fun parks.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div className="gt-funparks">
      <SeoHead
        title="Fun Parks & Water Parks in Gondia"
        description="Find family-friendly fun parks, water parks and agro-tourism spots around Gondia, Maharashtra including timings and entry information."
        path="/funparks"
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/funparks', label: 'Fun Parks' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <header>
        <h1>Fun Parks Near Gondia</h1>
        <p>Enjoy adventure, water rides and family entertainment.</p>
      </header>

      {loading && <LoadingState label="Loading fun parks..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="fp-grid">
          {parks.map((park, i) => (
            <Link
              to={`/place/${park.slug}`}
              className="fp-card"
              key={park.slug}
              style={{ '--i': i }}
            >
              <div className="fp-media">
                <img src={resolveImg(park.heroImg)} alt={park.name} loading="lazy" />
                <span className="fp-pill">🎢 Fun Park</span>
              </div>
              <div className="fp-body">
                <h2>{park.name}</h2>
                {park.tagline && <p className="fp-tagline">{park.tagline}</p>}
                <p className="fp-summary">{park.summary}</p>
                {(park.info?.timings || park.info?.entryFee) && (
                  <div className="fp-meta">
                    {park.info?.timings && <span>🕒 {park.info.timings}</span>}
                    {park.info?.entryFee && <span>🎟 {park.info.entryFee}</span>}
                  </div>
                )}
                <span className="fp-cta">Explore park <span className="fp-arrow">→</span></span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <footer>
        <h3>Gondia Tourism</h3>
        <p>Explore fun parks, wildlife and beautiful places around Gondia.</p>
        <p>© 2026 Gondia Tourism | Fun • Adventure • Entertainment</p>
      </footer>
    </div>
  )
}
