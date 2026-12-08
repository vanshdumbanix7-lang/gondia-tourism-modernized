import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { CATEGORY_META } from '../data/categoryMeta.js'
import { fetchPlaces } from '../api/places.js'
import { resolveImg } from '../utils/image.js'
import '../styles/tourism.css'

const SECTION_COPY = {
  waterfalls: {
    tag: 'Monsoon Escapes',
    desc: 'Gondia hides 8+ scenic waterfalls that come alive in the monsoon — perfect for photography, picnics and quiet getaways.',
  },
  'nature-wildlife': {
    tag: 'Jungle Safaris & Green Escapes',
    desc: 'Home to tiger reserves, sanctuaries and 10+ forest and eco-tourism spots, Gondia offers thrilling safaris and rare sightings for wildlife and nature lovers alike.',
  },
  funparks: {
    tag: 'Family Day Out',
    desc: '5+ fun parks, water rides and picnic spots make Gondia a great weekend destination for the whole family.',
  },
}

// Nature-wildlife is a mixed category (tiger reserves alongside quiet forest
// trails). A plain slice(0, 3) surfaced three wildlife reserves in a row, so
// this preview is hand-picked instead: one flagship wildlife spot plus two
// nature spots, each backed by its `type` tag on the Place document.
const FEATURED_SLUGS = {
  'nature-wildlife': ['itiadoh-dam', 'navegaon-lake-forest-area', 'kachargadh-caves'],
}

export default function Tourism() {
  const [places, setPlaces] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    setError('')
    fetchPlaces()
      .then((data) => setPlaces(data))
      .catch((err) => setError(err.message || 'Could not load places.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const sections = places
    ? Object.keys(CATEGORY_META).map((id) => {
        const bySlug = FEATURED_SLUGS[id]
        const items = bySlug
          ? bySlug.map((slug) => places.find((p) => p.slug === slug)).filter(Boolean)
          : places.filter((p) => p.category === id).slice(0, 3)
        return { id, ...CATEGORY_META[id], ...SECTION_COPY[id], items }
      })
    : []

  return (
    <div className="gt-tourism">
      <SeoHead
        title="Places to Visit in Gondia"
        description="Explore top tourist places in Gondia, Maharashtra — monsoon waterfalls, Navegaon National Park, Nagzira Wildlife Sanctuary, lakes, caves and family fun parks."
        path="/tourism"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Places to Visit in Gondia, Maharashtra',
          description: 'Curated directory of waterfalls, wildlife sanctuaries, nature spots, and family fun parks in Gondia.',
        }}
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
          { to: '/about', label: 'About' },
        ]}
      />

      <section className="hero">
        <h1>Explore The Best Of Gondia</h1>
        <p>Waterfalls • Rich Nature & Wildlife • Family Fun — all in one place</p>
        <div className="hero-quicklinks">
          {Object.keys(CATEGORY_META).map((id) => (
            <a key={id} href={`#${id}`}>
              {CATEGORY_META[id].emoji} {CATEGORY_META[id].label}
            </a>
          ))}
        </div>
      </section>

      {loading && <LoadingState label="Loading destinations..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && sections.map((section) => (
        <section className="tourism-section" id={section.id} key={section.id}>
          <div className="category">
            <span className="category-tag">{section.tag}</span>
            <h2>{section.emoji} {section.label}</h2>
            <p className="category-desc">{section.desc}</p>
          </div>

          <div className="place-grid">
            {section.items.map((item) => (
              <Link to={`/place/${item.slug}`} className="place-card" key={item.slug}>
                <img src={resolveImg(item.heroImg)} alt={item.name} loading="lazy" />
                <h3>{item.name}</h3>
                <p>{item.summary}</p>
              </Link>
            ))}
          </div>

          <div className="view-all">
            <Link to={section.link}>View all {section.label.toLowerCase()} →</Link>
          </div>
        </section>
      ))}

      <Footer text="© 2026 Gondia Tourism" />
    </div>
  )
}
