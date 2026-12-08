import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { fetchPlaces } from '../api/places.js'
import { resolveImg } from '../utils/image.js'
import '../styles/nature-wildlife.css'

export default function NatureWildlife() {
  const [spots, setSpots] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    setError('')
    fetchPlaces({ category: 'nature-wildlife' })
      .then((data) => setSpots(data))
      .catch((err) => setError(err.message || 'Could not load nature & wildlife spots.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div className="gt-nature-wildlife">
      <SeoHead
        title="Nature & Wildlife in Gondia"
        description="Explore Navegaon National Park, Nagzira Wildlife Sanctuary, New Nagzira Tiger Reserve, Itiadoh Dam, Kachargadh Caves and forest trails in Gondia, Maharashtra."
        path="/nature-wildlife"
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/nature-wildlife', label: 'Nature & Wildlife' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <section className="hero">
        <div className="hero-content">
          <h1>🌿 Rich Nature and Wildlife</h1>
          <p>Forests • Nature Trails • Jungle Safaris • Rare Wildlife</p>
        </div>
      </section>

      <div className="intro-strip">
        <p>
          Experience thrilling jungle safaris, dense forests, rare wildlife
          species and breathtaking green landscapes in and around Gondia —
          all in one guide.
        </p>
      </div>

      {loading && <LoadingState label="Loading nature & wildlife spots..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          <div className="nw-grid">
            {spots.map((spot, i) => (
              <Link
                to={`/place/${spot.slug}`}
                className="nw-card"
                key={spot.slug}
                style={{ '--i': i }}
              >
                <div className="nw-media">
                  <img src={resolveImg(spot.heroImg)} alt={spot.name} loading="lazy" />
                  <span className="nw-type-pill">
                    {spot.type === 'wildlife' ? '🐆 Wildlife' : '🌳 Nature'}
                  </span>
                </div>
                <div className="nw-body">
                  <h2>{spot.name}</h2>
                  {spot.tagline && <p className="nw-tagline">{spot.tagline}</p>}
                  <p className="nw-summary">{spot.summary}</p>
                  {(spot.info?.distance || spot.info?.duration) && (
                    <div className="nw-meta">
                      {spot.info?.distance && <span>📍 {spot.info.distance}</span>}
                      {spot.info?.duration && <span>⏱ {spot.info.duration}</span>}
                    </div>
                  )}
                  <span className="nw-cta">Explore spot <span className="nw-arrow">→</span></span>
                </div>
              </Link>
            ))}
          </div>

          <section className="highlight">
            <h2>🌿 {spots.length}+ Nature & Wildlife Attractions Around Gondia</h2>
            <p>
              Explore forests, nature trails, tiger reserves, sanctuaries and
              green landscapes that showcase the natural beauty and wildlife of
              Gondia.
            </p>
          </section>
        </>
      )}

      <Footer text="© 2026 Gondia Tourism | Rich Nature and Wildlife Guide" />
    </div>
  )
}
