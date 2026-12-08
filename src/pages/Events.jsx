import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import { LoadingState, ErrorState } from '../components/DataState.jsx'
import { fetchEvents } from '../api/events.js'
import { resolveImg } from '../utils/image.js'
import '../styles/events.css'

function formatEventDates(startDate, endDate) {
  const opts = { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }
  const start = new Date(startDate).toLocaleDateString('en-IN', opts)
  const end = new Date(endDate || startDate).toLocaleDateString('en-IN', opts)
  return start === end ? start : `${start} – ${end}`
}

function EventCard({ event }) {
  const statusLabel =
    event.status === 'ongoing'
      ? 'Ongoing'
      : event.status === 'upcoming'
        ? 'Upcoming'
        : 'Completed'

  const timeRange = [event.startTime, event.endTime].filter(Boolean).join(' – ')

  return (
    <article className="event-card">
      <div className="event-media">
        {event.posterImg && (
          <img src={resolveImg(event.posterImg)} alt={event.title} loading="lazy" />
        )}
        <div className="event-badges">
          <span className={`event-status-badge is-${event.status}`}>{statusLabel}</span>
          {event.isSample && <span className="event-sample-badge">Sample / Demo Event</span>}
        </div>
      </div>

      <div className="event-body">
        <span className="event-category">{event.category || 'Event'}</span>
        <h3>{event.title}</h3>

        <div className="event-meta-list">
          <span>📅 {formatEventDates(event.startDate, event.endDate)}</span>
          {timeRange && <span>🕒 {timeRange}</span>}
          <span>📍 {event.location}</span>
        </div>

        <p className="event-desc">{event.shortDescription}</p>

        <Link to={`/events/${event.slug}`} className="event-cta">
          View Details <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}

export default function Events() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCompleted, setShowCompleted] = useState(false)

  const load = () => {
    setLoading(true)
    setError('')
    fetchEvents()
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'Could not load events.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const ongoing = data?.ongoing || []
  const upcoming = data?.upcoming || []
  const completed = data?.completed || []

  const eventsSchema = (data?.events || []).slice(0, 10).map((ev) => ({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: ev.title,
    startDate: ev.startDate,
    endDate: ev.endDate || ev.startDate,
    eventStatus:
      ev.status === 'completed'
        ? 'https://schema.org/EventScheduled'
        : 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: ev.location,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Gondia',
        addressRegion: 'Maharashtra',
        addressCountry: 'IN',
      },
    },
    description: ev.shortDescription,
    image: ev.posterImg ? resolveImg(ev.posterImg) : undefined,
  }))

  return (
    <div className="gt-events">
      <SeoHead
        title="Events in Gondia — Ongoing & Upcoming"
        description="Explore ongoing and upcoming tourism, cultural and community events in and around Gondia, Maharashtra."
        path="/events"
        schema={eventsSchema.length ? eventsSchema : null}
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

      <header className="events-hero">
        <span className="events-hero-eyebrow">Gondia Calendar</span>
        <h1>Ongoing &amp; Upcoming Events</h1>
        <p>
          Discover festivals, eco-tourism gatherings and local celebrations in and around Gondia, with live date-based status tracking.
        </p>
      </header>

      <main className="events-container">
        {loading && <LoadingState label="Loading events..." />}
        {!loading && error && <ErrorState message={error} onRetry={load} />}

        {!loading && !error && (
          <>
            <section aria-labelledby="ongoing-heading">
              <div className="events-group-head">
                <h2 id="ongoing-heading">
                  Ongoing Events
                  <span className="events-count-pill">{ongoing.length}</span>
                </h2>
              </div>
              {ongoing.length === 0 ? (
                <div className="events-empty-box">
                  No events are currently ongoing today. Check upcoming events below!
                </div>
              ) : (
                <div className="events-grid">
                  {ongoing.map((ev) => (
                    <EventCard key={ev._id || ev.slug} event={ev} />
                  ))}
                </div>
              )}
            </section>

            <section aria-labelledby="upcoming-heading">
              <div className="events-group-head">
                <h2 id="upcoming-heading">
                  Upcoming Events
                  <span className="events-count-pill">{upcoming.length}</span>
                </h2>
              </div>
              {upcoming.length === 0 ? (
                <div className="events-empty-box">
                  No upcoming events scheduled right now. New events added in the Admin Panel appear here automatically.
                </div>
              ) : (
                <div className="events-grid">
                  {upcoming.map((ev) => (
                    <EventCard key={ev._id || ev.slug} event={ev} />
                  ))}
                </div>
              )}
            </section>

            {completed.length > 0 && (
              <section aria-labelledby="completed-heading">
                <div className="events-group-head">
                  <h2 id="completed-heading">
                    Completed Events
                    <span className="events-count-pill">{completed.length}</span>
                  </h2>
                  <button
                    type="button"
                    className="events-completed-toggle"
                    onClick={() => setShowCompleted((s) => !s)}
                  >
                    {showCompleted ? 'Hide past events' : 'Show past events'}
                  </button>
                </div>
                {showCompleted && (
                  <div className="events-grid">
                    {completed.map((ev) => (
                      <EventCard key={ev._id || ev.slug} event={ev} />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      <Footer text="© 2026 Gondia Tourism | Events" />
    </div>
  )
}
