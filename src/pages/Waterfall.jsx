import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { fetchPlaces } from '../api/places.js'
import { resolveImg } from '../utils/image.js'
import '../styles/waterfall.css'

export default function Waterfall() {
  const [waterfalls, setWaterfalls] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    setError('')
    fetchPlaces({ category: 'waterfalls' })
      .then((data) => setWaterfalls(data))
      .catch((err) => setError(err.message || 'Could not load waterfalls.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div className="gt-waterfall">
      <SeoHead
        title="Waterfalls Near Gondia"
        description="Discover scenic monsoon waterfalls near Gondia, Maharashtra including Godri Waterfall, Hazra Falls, Duglai Waterfall and more with timings and visitor tips."
        path="/waterfall"
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/waterfall', label: 'Waterfalls' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <section className="hero">
        <div className="hero-text">
          <h1>Beautiful Waterfalls Near Gondia</h1>
          <p>Explore nature's hidden gems and monsoon destinations.</p>
        </div>
      </section>

      {loading && <LoadingState label="Loading waterfalls..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          <div className="wf-grid">
            {waterfalls.map((fall, i) => (
              <Link
                to={`/place/${fall.slug}`}
                className="wf-card"
                key={fall.slug}
                style={{ '--i': i }}
              >
                <div className="wf-media">
                  <img src={resolveImg(fall.heroImg)} alt={fall.name} loading="lazy" />
                  <span className="wf-pill">💧 Waterfall</span>
                </div>
                <div className="wf-body">
                  <h2>{fall.name}</h2>
                  {fall.tagline && <p className="wf-tagline">{fall.tagline}</p>}
                  <p className="wf-summary">{fall.summary}</p>
                  {(fall.info?.distance || fall.info?.bestTime) && (
                    <div className="wf-meta">
                      {fall.info?.distance && <span>📍 {fall.info.distance}</span>}
                      {fall.info?.bestTime && <span>🗓 {fall.info.bestTime}</span>}
                    </div>
                  )}
                  <span className="wf-cta">Explore waterfall <span className="wf-arrow">→</span></span>
                </div>
              </Link>
            ))}
          </div>

          <section className="summary">
            <h2>💧 Explore {waterfalls.length}+ Waterfalls Around Gondia</h2>
            <p>
              These waterfalls offer scenic views, fresh air, photography spots,
              and memorable monsoon experiences for visitors.
            </p>
          </section>
        </>
      )}

      <Footer text="© 2026 Gondia Tourism | Waterfalls Guide" />
    </div>
  )
}
