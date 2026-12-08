import { useEffect, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import ReviewSection from '../components/ReviewSection.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { fetchHotelBySlug, fetchRelatedHotels } from '../api/hotels.js'
import { resolveImg } from '../utils/image.js'
import '../styles/placeDetail.css'
import '../styles/hotelDetail.css'

function Stars({ rating }) {
  const full = Math.round(rating)
  return (
    <span className="hd-stars" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < full ? 'star filled' : 'star'}>★</span>
      ))}
    </span>
  )
}

export default function HotelDetail() {
  const { slug } = useParams()
  const [hotel, setHotel] = useState(null)
  const [related, setRelated] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error' | 'notfound'
  const [error, setError] = useState('')

  const load = () => {
    setStatus('loading')
    setError('')
    fetchHotelBySlug(slug)
      .then((data) => {
        setHotel(data)
        return fetchRelatedHotels(data, 3)
      })
      .then((rel) => {
        setRelated(rel || [])
        setStatus('ready')
      })
      .catch((err) => {
        if (String(err.message).toLowerCase().includes('not found')) {
          setStatus('notfound')
        } else {
          setError(err.message || 'Could not load this hotel.')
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
      <div className="gt-place-detail gt-hotel-detail">
        <Navbar links={[{ to: '/', label: 'Home' }, { to: '/tourism', label: 'Tourism' }, { to: '/hotel', label: 'Hotels' }]} />
        <LoadingState label="Loading hotel details..." />
      </div>
    )
  }

  if (status === 'notfound') {
    return <Navigate to="/hotel" replace />
  }

  if (status === 'error') {
    return (
      <div className="gt-place-detail gt-hotel-detail">
        <Navbar links={[{ to: '/', label: 'Home' }, { to: '/tourism', label: 'Tourism' }, { to: '/hotel', label: 'Hotels' }]} />
        <ErrorState message={error} onRetry={load} />
      </div>
    )
  }

  const phoneHref = `tel:${(hotel.info.phone || '').replace(/\s+/g, '')}`
  const resolvedHero = resolveImg(hotel.heroImg)

  const hotelSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Hotel',
      name: hotel.name,
      description: hotel.summary || hotel.tagline,
      image: resolvedHero || undefined,
      priceRange: hotel.priceRange || undefined,
      telephone: hotel.info?.phone || undefined,
      email: hotel.info?.email || undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: hotel.info?.address || 'Gondia',
        addressLocality: 'Gondia',
        addressRegion: 'Maharashtra',
        addressCountry: 'IN',
      },
      ...(hotel.rating > 0 && hotel.reviewCount > 0
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: hotel.rating,
              reviewCount: hotel.reviewCount,
            },
          }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gondia-tourism-modernized.vercel.app/' },
        { '@type': 'ListItem', position: 2, name: 'Hotels', item: 'https://gondia-tourism-modernized.vercel.app/hotel' },
        { '@type': 'ListItem', position: 3, name: hotel.name, item: `https://gondia-tourism-modernized.vercel.app/hotel/${hotel.slug}` },
      ],
    },
  ]

  return (
    <div className="gt-place-detail gt-hotel-detail">
      <SeoHead
        title={`${hotel.name} — Hotel in Gondia`}
        description={hotel.summary || hotel.tagline || `Stay at ${hotel.name} in Gondia, Maharashtra.`}
        path={`/hotel/${hotel.slug}`}
        image={resolvedHero}
        schema={hotelSchema}
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <section
        className="pd-hero"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(15,36,25,0.15) 0%, rgba(15,36,25,0.78) 100%), url(${resolveImg(hotel.heroImg)})` }}
      >
        <div className="pd-hero-inner">
          <div className="pd-breadcrumb">
            <Link to="/hotel">Hotels</Link>
            <span>/</span>
            <span>{hotel.name}</span>
          </div>
          <span className="eyebrow pd-eyebrow">🏨 Stay in Gondia</span>
          <h1>{hotel.name}</h1>
          <p className="pd-tagline">{hotel.tagline}</p>
          <div className="hd-hero-meta">
            <Stars rating={hotel.rating} />
            <span className="hd-rating-text">{hotel.rating} · {hotel.reviewCount} reviews</span>
          </div>
        </div>
      </section>

      <section className="pd-body">
        <div className="pd-main">
          <div className="hd-actions">
            <FavoriteButton favoriteKey={`hotel:${hotel.slug}`} label="Save Hotel" />
            <a className="hd-call-btn" href={phoneHref}>
              📞 Call {hotel.info.phone}
            </a>
          </div>

          <h2>About {hotel.name}</h2>
          {hotel.description.map((para, i) => (
            <p key={i}>{para}</p>
          ))}

          <h3>Amenities</h3>
          <div className="hd-amenities">
            {hotel.amenities.map((a) => (
              <span className="hd-chip" key={a}>{a}</span>
            ))}
          </div>

          {hotel.gallery?.length > 1 && (
            <>
              <h3>Gallery</h3>
              <div className="pd-gallery">
                {hotel.gallery.map((img, i) => (
                  <img key={i} src={resolveImg(img)} alt={`${hotel.name} ${i + 1}`} loading="lazy" />
                ))}
              </div>
            </>
          )}

          <ReviewSection itemType="hotel" itemSlug={hotel.slug} itemName={hotel.name} />
        </div>

        <aside className="pd-sidebar">
          <div className="pd-info-card">
            <h3>Stay Info</h3>
            <div className="hd-price-row">
              <span className="hd-price">{hotel.priceRange}</span>
              <span className="hd-price-unit">{hotel.priceUnit}</span>
            </div>
            <dl>
              <div>
                <dt>Address</dt>
                <dd>{hotel.info.address}</dd>
              </div>
              <div>
                <dt>Distance</dt>
                <dd>{hotel.info.distance}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd><a href={phoneHref}>{hotel.info.phone}</a></dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd><a href={`mailto:${hotel.info.email}`}>{hotel.info.email}</a></dd>
              </div>
              <div>
                <dt>Check-in / Check-out</dt>
                <dd>{hotel.info.checkIn} – {hotel.info.checkOut}</dd>
              </div>
              <div>
                <dt>Room Types</dt>
                <dd>{hotel.info.roomTypes}</dd>
              </div>
            </dl>
            <Link to="/hotel" className="pd-back-link">← Back to Hotels</Link>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="pd-related">
          <h2>More Hotels in Gondia</h2>
          <div className="pd-related-grid">
            {related.map((r) => (
              <Link to={`/hotel/${r.slug}`} className="pd-related-card" key={r.slug}>
                <img src={resolveImg(r.heroImg)} alt={r.name} loading="lazy" />
                <div className="pd-related-card-body">
                  <h4>{r.name}</h4>
                  <p>{r.summary}</p>
                  <span className="hd-related-price">{r.priceRange} {r.priceUnit}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Footer text={`© 2026 Gondia Tourism | ${hotel.name}`} />
    </div>
  )
}
