import { useEffect, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import ReviewSection from '../components/ReviewSection.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { CATEGORY_META } from '../data/categoryMeta.js'
import { fetchPlaceBySlug, fetchRelatedPlaces } from '../api/places.js'
import { resolveImg } from '../utils/image.js'
import '../styles/placeDetail.css'

export default function PlaceDetail() {
  const { slug } = useParams()
  const [place, setPlace] = useState(null)
  const [related, setRelated] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error' | 'notfound'
  const [error, setError] = useState('')

  const load = () => {
    setStatus('loading')
    setError('')
    fetchPlaceBySlug(slug)
      .then((data) => {
        setPlace(data)
        return fetchRelatedPlaces(data, 3)
      })
      .then((rel) => {
        setRelated(rel || [])
        setStatus('ready')
      })
      .catch((err) => {
        if (String(err.message).toLowerCase().includes('not found')) {
          setStatus('notfound')
        } else {
          setError(err.message || 'Could not load this place.')
          setStatus('error')
        }
      })
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  if (status === 'loading') {
    return (
      <div className="gt-place-detail">
        <Navbar links={[{ to: '/', label: 'Home' }, { to: '/tourism', label: 'Tourism' }, { to: '/hotel', label: 'Hotels' }]} />
        <LoadingState label="Loading place details..." />
      </div>
    )
  }

  if (status === 'notfound') {
    return <Navigate to="/tourism" replace />
  }

  if (status === 'error') {
    return (
      <div className="gt-place-detail">
        <Navbar links={[{ to: '/', label: 'Home' }, { to: '/tourism', label: 'Tourism' }, { to: '/hotel', label: 'Hotels' }]} />
        <ErrorState message={error} onRetry={load} />
      </div>
    )
  }

  const category = CATEGORY_META[place.category]
  const resolvedHero = resolveImg(place.heroImg)

  const placeSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristAttraction',
      name: place.name,
      description: place.summary || place.tagline,
      image: resolvedHero || undefined,
      address: {
        '@type': 'PostalAddress',
        addressLocality: place.info?.location || 'Gondia',
        addressRegion: 'Maharashtra',
        addressCountry: 'IN',
      },
      isAccessibleForFree: place.info?.entryFee?.toLowerCase() === 'free' ? true : undefined,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gondia-tourism-modernized.vercel.app/' },
        { '@type': 'ListItem', position: 2, name: 'Tourism', item: 'https://gondia-tourism-modernized.vercel.app/tourism' },
        { '@type': 'ListItem', position: 3, name: category.label, item: `https://gondia-tourism-modernized.vercel.app${category.link}` },
        { '@type': 'ListItem', position: 4, name: place.name, item: `https://gondia-tourism-modernized.vercel.app/place/${place.slug}` },
      ],
    },
  ]

  return (
    <div className="gt-place-detail">
      <SeoHead
        title={`${place.name} — ${category.label}`}
        description={place.summary || place.tagline || `Visit ${place.name} in Gondia, Maharashtra.`}
        path={`/place/${place.slug}`}
        image={resolvedHero}
        schema={placeSchema}
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: category.link, label: category.label },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <section
        className="pd-hero"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(15,36,25,0.15) 0%, rgba(15,36,25,0.78) 100%), url(${resolveImg(place.heroImg)})` }}
      >
        <div className="pd-hero-inner">
          <div className="pd-breadcrumb">
            <Link to="/tourism">Tourism</Link>
            <span>/</span>
            <Link to={category.link}>{category.label}</Link>
            <span>/</span>
            <span>{place.name}</span>
          </div>
          <span className="eyebrow pd-eyebrow">{category.emoji} {category.label}</span>
          <h1>{place.name}</h1>
          <p className="pd-tagline">{place.tagline}</p>
        </div>
      </section>

      <section className="pd-body">
        <div className="pd-main">
          <div className="pd-actions">
            <FavoriteButton favoriteKey={`place:${place.slug}`} label="Save Place" />
          </div>

          <h2>About {place.name}</h2>
          {place.description.map((para, i) => (
            <p key={i}>{para}</p>
          ))}

          {place.highlights?.length > 0 && (
            <>
              <h3>Highlights</h3>
              <ul className="pd-highlights">
                {place.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}

          {place.gallery?.length > 1 && (
            <>
              <h3>Gallery</h3>
              <div className="pd-gallery">
                {place.gallery.map((img, i) => (
                  <img key={i} src={resolveImg(img)} alt={`${place.name} ${i + 1}`} loading="lazy" />
                ))}
              </div>
            </>
          )}

          {place.thingsToDo?.length > 0 && (
            <>
              <h3>Things to Do</h3>
              <ul className="pd-list">
                {place.thingsToDo.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}

          {place.tips?.length > 0 && (
            <>
              <h3>Visitor Tips</h3>
              <ul className="pd-list pd-tips">
                {place.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}

          <ReviewSection itemType="place" itemSlug={place.slug} itemName={place.name} />
        </div>

        <aside className="pd-sidebar">
          <div className="pd-info-card">
            <h3>Trip Info</h3>
            <dl>
              <div>
                <dt>Location</dt>
                <dd>{place.info.location}</dd>
              </div>
              <div>
                <dt>Distance</dt>
                <dd>{place.info.distance}</dd>
              </div>
              <div>
                <dt>Best Time</dt>
                <dd>{place.info.bestTime}</dd>
              </div>
              <div>
                <dt>Timings</dt>
                <dd>{place.info.timings}</dd>
              </div>
              <div>
                <dt>Entry Fee</dt>
                <dd>{place.info.entryFee}</dd>
              </div>
              <div>
                <dt>Suggested Duration</dt>
                <dd>{place.info.duration}</dd>
              </div>
            </dl>
            <Link to={category.link} className="pd-back-link">← Back to {category.label}</Link>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="pd-related">
          <h2>More {category.label}</h2>
          <div className="pd-related-grid">
            {related.map((r) => (
              <Link to={`/place/${r.slug}`} className="pd-related-card" key={r.slug}>
                <img src={resolveImg(r.heroImg)} alt={r.name} loading="lazy" />
                <div className="pd-related-card-body">
                  <h4>{r.name}</h4>
                  <p>{r.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Footer text={`© 2026 Gondia Tourism | ${category.label}`} />
    </div>
  )
}
