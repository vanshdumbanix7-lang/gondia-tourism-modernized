import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { fetchEventBySlug } from '../api/events.js'
import { resolveImg } from '../utils/image.js'
import '../styles/placeDetail.css'
import '../styles/events.css'

function formatEventDates(startDate, endDate) {
  const opts = { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' }
  const start = new Date(startDate).toLocaleDateString('en-IN', opts)
  const end = new Date(endDate || startDate).toLocaleDateString('en-IN', opts)
  return start === end ? start : `${start} – ${end}`
}

export default function EventDetail() {
  const { slug } = useParams()
  const [event, setEvent] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = () => {
    setStatus('loading')
    setError('')
    fetchEventBySlug(slug)
      .then((data) => {
        setEvent(data)
        setStatus('ready')
      })
      .catch((err) => {
        if (String(err.message).toLowerCase().includes('not found')) {
          setStatus('notfound')
        } else {
          setError(err.message || 'Could not load event details.')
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
      <div className="gt-place-detail gt-events">
        <Navbar links={[{ to: '/', label: 'Home' }, { to: '/events', label: 'Events' }, { to: '/tourism', label: 'Tourism' }]} />
        <LoadingState label="Loading event details..." />
      </div>
    )
  }

  if (status === 'notfound') {
    return <Navigate to="/events" replace />
  }

  if (status === 'error') {
    return (
      <div className="gt-place-detail gt-events">
        <Navbar links={[{ to: '/', label: 'Home' }, { to: '/events', label: 'Events' }, { to: '/tourism', label: 'Tourism' }]} />
        <ErrorState message={error} onRetry={load} />
      </div>
    )
  }

  const timeRange = [event.startTime, event.endTime].filter(Boolean).join(' – ')
  const statusLabel =
    event.status === 'ongoing'
      ? 'Ongoing Event'
      : event.status === 'upcoming'
        ? 'Upcoming Event'
        : 'Completed Event'
  const resolvedHero = resolveImg(event.posterImg)

  const eventSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.title,
      startDate: event.startDate,
      endDate: event.endDate || event.startDate,
      description: event.shortDescription,
      image: resolvedHero || undefined,
      location: {
        '@type': 'Place',
        name: event.location,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Gondia',
          addressRegion: 'Maharashtra',
          addressCountry: 'IN',
        },
      },
      organizer: event.organizer ? { '@type': 'Organization', name: event.organizer } : undefined,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gondia-tourism-modernized.vercel.app/' },
        { '@type': 'ListItem', position: 2, name: 'Events', item: 'https://gondia-tourism-modernized.vercel.app/events' },
        { '@type': 'ListItem', position: 3, name: event.title, item: `https://gondia-tourism-modernized.vercel.app/events/${event.slug}` },
      ],
    },
  ]

  return (
    <div className="gt-place-detail gt-events">
      <SeoHead
        title={`${event.title} — Gondia Events`}
        description={event.shortDescription || `${event.title} at ${event.location}.`}
        path={`/events/${event.slug}`}
        image={resolvedHero}
        schema={eventSchema}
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
        style={{
          backgroundImage: resolvedHero
            ? `linear-gradient(180deg, rgba(15,36,25,0.25) 0%, rgba(15,36,25,0.82) 100%), url(${resolvedHero})`
            : 'linear-gradient(135deg, var(--forest-deep), var(--forest))',
        }}
      >
        <div className="pd-hero-inner">
          <div className="pd-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/events">Events</Link>
            <span>/</span>
            <span>{event.title}</span>
          </div>
          <span className={`event-status-badge is-${event.status} event-detail-status-pill`}>
            {statusLabel}
          </span>
          <h1>{event.title}</h1>
          <p className="pd-tagline">{event.location}</p>
        </div>
      </section>

      <section className="pd-body">
        <div className="pd-main">
          {event.isSample && (
            <div className="event-detail-notice" role="note">
              <strong>Sample / Demo Event:</strong> This listing is provided as demonstration data for development and can be edited or removed anytime in the Admin Panel.
            </div>
          )}

          <h2>About This Event</h2>
          {event.shortDescription && <p>{event.shortDescription}</p>}
          {(event.description || []).map((para, i) => (
            <p key={i}>{para}</p>
          ))}

          {event.highlights?.length > 0 && (
            <>
              <h3>Highlights</h3>
              <ul className="pd-highlights">
                {event.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="pd-sidebar">
          <div className="pd-info-card">
            <h3>Event Details</h3>
            <dl>
              <div>
                <dt>Status</dt>
                <dd style={{ textTransform: 'capitalize' }}>{event.status}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{formatEventDates(event.startDate, event.endDate)}</dd>
              </div>
              {timeRange && (
                <div>
                  <dt>Time</dt>
                  <dd>{timeRange}</dd>
                </div>
              )}
              <div>
                <dt>Location</dt>
                <dd>{event.location}</dd>
              </div>
              {event.organizer && (
                <div>
                  <dt>Organizer</dt>
                  <dd>{event.organizer}</dd>
                </div>
              )}
              {event.entryInfo && (
                <div>
                  <dt>Entry Info</dt>
                  <dd>{event.entryInfo}</dd>
                </div>
              )}
            </dl>
            <Link to="/events" className="pd-back-link">← Back to All Events</Link>
          </div>
        </aside>
      </section>

      <Footer text={`© 2026 Gondia Tourism | ${event.title}`} />
    </div>
  )
}
