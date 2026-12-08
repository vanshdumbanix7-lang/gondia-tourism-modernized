import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authFetch, clearAuth } from '../utils/auth.js'
import { CATEGORY_META } from '../data/categoryMeta.js'
import { adminListPlaces, adminCreatePlace, adminUpdatePlace, adminDeletePlace } from '../api/adminPlaces.js'
import { adminListHotels, adminCreateHotel, adminUpdateHotel, adminDeleteHotel } from '../api/adminHotels.js'
import { adminListEvents, adminCreateEvent, adminUpdateEvent, adminDeleteEvent } from '../api/adminEvents.js'
import { resolveImg } from '../utils/image.js'
import PlaceForm from '../components/admin/PlaceForm.jsx'
import HotelForm from '../components/admin/HotelForm.jsx'
import EventForm from '../components/admin/EventForm.jsx'
import SeoHead from '../components/SeoHead.jsx'
import '../styles/dashboard.css'
import '../styles/reviews.css'
import '../styles/admin.css'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Manage Users' },
  { id: 'reviews', label: 'Manage Reviews' },
  { id: 'bookings', label: 'Manage Bookings' },
  { id: 'places', label: 'Manage Places' },
  { id: 'hotels', label: 'Manage Hotels' },
  { id: 'events', label: 'Manage Events' },
]

export default function Admin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [reviews, setReviews] = useState([])
  const [bookings, setBookings] = useState([])
  const [busyId, setBusyId] = useState(null)

  // Places & hotels — managed entirely through this panel now, backed by
  // /api/admin/places and /api/admin/hotels.
  const [places, setPlaces] = useState([])
  const [hotels, setHotels] = useState([])
  const [events, setEvents] = useState([])
  const [placeView, setPlaceView] = useState({ mode: 'list' }) // { mode: 'list' } | { mode: 'create' } | { mode: 'edit', place }
  const [hotelView, setHotelView] = useState({ mode: 'list' })
  const [eventView, setEventView] = useState({ mode: 'list' })
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const [overviewRes, usersRes, reviewsRes, bookingsRes, placesData, hotelsData, eventsData] = await Promise.all([
          authFetch('/api/admin/overview'),
          authFetch('/api/admin/users'),
          authFetch('/api/admin/reviews'),
          authFetch('/api/admin/bookings'),
          adminListPlaces(),
          adminListHotels(),
          adminListEvents(),
        ])
        const [overviewData, usersData, reviewsData, bookingsData] = await Promise.all([
          overviewRes.json(),
          usersRes.json(),
          reviewsRes.json(),
          bookingsRes.json(),
        ])

        if (cancelled) return

        if (overviewData.success) setStats(overviewData.stats)
        if (usersData.success) setUsers(usersData.users)
        if (reviewsData.success) setReviews(reviewsData.reviews)
        if (bookingsData.success) setBookings(bookingsData.bookings)
        setPlaces(placesData)
        setHotels(hotelsData)
        setEvents(eventsData)

        if (!overviewData.success) setError('Could not load admin data. Try signing in again.')
      } catch {
        if (!cancelled) setError('Could not reach the server. Is the backend running on port 5200?')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const handleLogout = () => {
    clearAuth()
    navigate('/signin')
  }

  const removeUser = async (id) => {
    if (!window.confirm('Remove this user and all of their reviews? This cannot be undone.')) return
    setBusyId(id)
    try {
      const res = await authFetch(`/api/admin/users/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== id))
        setReviews((prev) => prev.filter((r) => r.user !== id))
      }
    } catch {
      setError('Could not remove that user right now.')
    } finally {
      setBusyId(null)
    }
  }

  const removeReview = async (id) => {
    if (!window.confirm('Delete this review?')) return
    setBusyId(id)
    try {
      const res = await authFetch(`/api/admin/reviews/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) setReviews((prev) => prev.filter((r) => r._id !== id))
    } catch {
      setError('Could not delete that review right now.')
    } finally {
      setBusyId(null)
    }
  }

  const removeBooking = async (userId, bookingId) => {
    if (!window.confirm('Cancel this trip plan?')) return
    setBusyId(bookingId)
    try {
      const res = await authFetch(`/api/admin/bookings/${userId}/${bookingId}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) setBookings((prev) => prev.filter((b) => b._id !== bookingId))
    } catch {
      setError('Could not cancel that trip plan right now.')
    } finally {
      setBusyId(null)
    }
  }

  // ---------------------------------------------------------------------
  // Places CRUD
  // ---------------------------------------------------------------------
  const submitPlace = async (payload) => {
    setFormSubmitting(true)
    setFormError('')
    try {
      const isEdit = placeView.mode === 'edit'
      const data = isEdit ? await adminUpdatePlace(placeView.place._id, payload) : await adminCreatePlace(payload)
      if (!data.success) {
        setFormError(data.message || 'Could not save that place.')
        return
      }
      setPlaces((prev) => {
        if (isEdit) return prev.map((p) => (p._id === data.place._id ? data.place : p))
        return [data.place, ...prev]
      })
      setPlaceView({ mode: 'list' })
    } catch {
      setFormError('Could not reach the server. Please try again.')
    } finally {
      setFormSubmitting(false)
    }
  }

  const deletePlace = async (place) => {
    if (!window.confirm(`Delete "${place.name}"? This cannot be undone.`)) return
    setBusyId(place._id)
    try {
      const data = await adminDeletePlace(place._id)
      if (data.success) setPlaces((prev) => prev.filter((p) => p._id !== place._id))
      else setError(data.message || 'Could not delete that place.')
    } catch {
      setError('Could not delete that place right now.')
    } finally {
      setBusyId(null)
    }
  }

  // ---------------------------------------------------------------------
  // Hotels CRUD
  // ---------------------------------------------------------------------
  const submitHotel = async (payload) => {
    setFormSubmitting(true)
    setFormError('')
    try {
      const isEdit = hotelView.mode === 'edit'
      const data = isEdit ? await adminUpdateHotel(hotelView.hotel._id, payload) : await adminCreateHotel(payload)
      if (!data.success) {
        setFormError(data.message || 'Could not save that hotel.')
        return
      }
      setHotels((prev) => {
        if (isEdit) return prev.map((h) => (h._id === data.hotel._id ? data.hotel : h))
        return [data.hotel, ...prev]
      })
      setHotelView({ mode: 'list' })
    } catch {
      setFormError('Could not reach the server. Please try again.')
    } finally {
      setFormSubmitting(false)
    }
  }

  const deleteHotel = async (hotel) => {
    if (!window.confirm(`Delete "${hotel.name}"? This cannot be undone.`)) return
    setBusyId(hotel._id)
    try {
      const data = await adminDeleteHotel(hotel._id)
      if (data.success) setHotels((prev) => prev.filter((h) => h._id !== hotel._id))
      else setError(data.message || 'Could not delete that hotel.')
    } catch {
      setError('Could not delete that hotel right now.')
    } finally {
      setBusyId(null)
    }
  }

  // ---------------------------------------------------------------------
  // Events CRUD
  // ---------------------------------------------------------------------
  const submitEvent = async (payload) => {
    setFormSubmitting(true)
    setFormError('')
    try {
      const isEdit = eventView.mode === 'edit'
      const data = isEdit ? await adminUpdateEvent(eventView.event._id, payload) : await adminCreateEvent(payload)
      if (!data.success) {
        setFormError(data.message || 'Could not save that event.')
        return
      }
      setEvents((prev) => {
        if (isEdit) return prev.map((ev) => (ev._id === data.event._id ? data.event : ev))
        return [data.event, ...prev]
      })
      setEventView({ mode: 'list' })
    } catch {
      setFormError('Could not reach the server. Please try again.')
    } finally {
      setFormSubmitting(false)
    }
  }

  const deleteEvent = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}"? This cannot be undone.`)) return
    setBusyId(ev._id)
    try {
      const data = await adminDeleteEvent(ev._id)
      if (data.success) setEvents((prev) => prev.filter((item) => item._id !== ev._id))
      else setError(data.message || 'Could not delete that event.')
    } catch {
      setError('Could not delete that event right now.')
    } finally {
      setBusyId(null)
    }
  }

  const categoryCounts = Object.keys(CATEGORY_META).map((id) => ({
    id,
    ...CATEGORY_META[id],
    count: places.filter((p) => p.category === id).length,
  }))

  return (
    <div className="gt-dashboard">
      <SeoHead title="Site Administration" description="Admin panel for Gondia Tourism." path="/admin" noindex />
      <aside className="dash-sidebar">
        <Link to="/" className="dash-sidebar-logo">
          <span className="dash-sidebar-logo-mark">GT</span>
          <span>
            Gondia Tourism
            <small>Admin panel</small>
          </span>
        </Link>

        <nav className="dash-sidebar-nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`dash-nav-item${tab === t.id ? ' is-active' : ''}`}
              onClick={() => {
                setTab(t.id)
                setFormError('')
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <button type="button" className="dash-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <div className="dash-content">
        <header className="dash-topbar">
          <div>
            <span className="dash-eyebrow">Admin</span>
            <h1>Site Administration</h1>
            <p className="dash-sub">Manage travellers, moderate reviews, and keep destinations & hotels up to date.</p>
          </div>
        </header>

        {error && <p className="dash-error">{error}</p>}

        {loading ? (
          <p className="dash-loading">Loading admin data...</p>
        ) : (
          <>
            {tab === 'overview' && (
              <>
                <div className="dash-stats-row">
                  <div className="dash-stat-card">
                    <div>
                      <span className="dash-stat-value">{stats?.totalUsers ?? 0}</span>
                      <span className="dash-stat-label">Registered Users</span>
                    </div>
                  </div>
                  <div className="dash-stat-card">
                    <div>
                      <span className="dash-stat-value">{stats?.totalReviews ?? 0}</span>
                      <span className="dash-stat-label">Reviews Posted</span>
                    </div>
                  </div>
                  <div className="dash-stat-card">
                    <div>
                      <span className="dash-stat-value">{stats?.totalBookings ?? 0}</span>
                      <span className="dash-stat-label">Trip Plans</span>
                    </div>
                  </div>
                  <div className="dash-stat-card">
                    <div>
                      <span className="dash-stat-value">{stats?.avgRating ?? '—'}</span>
                      <span className="dash-stat-label">Avg. Site Rating</span>
                    </div>
                  </div>
                </div>

                <div className="dash-grid">
                  <div className="dash-card dash-card-wide">
                    <div className="dash-card-head">
                      <h2>Recent Reviews</h2>
                      <button type="button" className="dash-link-btn" onClick={() => setTab('reviews')}>Manage all</button>
                    </div>
                    {reviews.length === 0 ? (
                      <p className="dash-empty">No reviews have been posted yet.</p>
                    ) : (
                      <ul className="admin-mini-list">
                        {reviews.slice(0, 5).map((r) => (
                          <li key={r._id}>
                            <strong>{r.userName}</strong> rated <span>{r.itemSlug}</span>
                            <span className="admin-mini-rating">{r.rating}★</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="dash-card dash-card-wide">
                    <div className="dash-card-head">
                      <h2>Recent Trip Plans</h2>
                      <button type="button" className="dash-link-btn" onClick={() => setTab('bookings')}>Manage all</button>
                    </div>
                    {bookings.length === 0 ? (
                      <p className="dash-empty">No trip plans have been added yet.</p>
                    ) : (
                      <ul className="admin-mini-list">
                        {bookings.slice(0, 5).map((b) => (
                          <li key={b._id}>
                            <strong>{b.userName}</strong> planned <span>{b.destination}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </>
            )}

            {tab === 'users' && (
              <div className="dash-card dash-card-wide">
                <div className="dash-card-head">
                  <h2>Registered Users</h2>
                  <span className="admin-count">{users.length} total</span>
                </div>
                {users.length === 0 ? (
                  <p className="dash-empty">No users have signed up yet.</p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Joined</th>
                          <th>Favorites</th>
                          <th>Bookings</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td>{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</td>
                            <td>{u.email}</td>
                            <td>{u.phone || '—'}</td>
                            <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</td>
                            <td>{u.favorites?.length || 0}</td>
                            <td>{u.bookings?.length || 0}</td>
                            <td>
                              <button type="button" className="admin-danger-btn" onClick={() => removeUser(u.id)} disabled={busyId === u.id}>
                                {busyId === u.id ? 'Removing...' : 'Remove'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'reviews' && (
              <div className="dash-card dash-card-wide">
                <div className="dash-card-head">
                  <h2>All Reviews</h2>
                  <span className="admin-count">{reviews.length} total</span>
                </div>
                {reviews.length === 0 ? (
                  <p className="dash-empty">No reviews have been posted yet.</p>
                ) : (
                  <ul className="gt-review-list">
                    {reviews.map((r) => (
                      <li key={r._id} className="gt-review-card">
                        <div className="gt-review-card-head">
                          <div className="gt-review-avatar">{r.userName?.[0]?.toUpperCase() || '?'}</div>
                          <div>
                            <strong>{r.userName}</strong>
                            <div className="gt-review-card-meta">
                              <span className="admin-badge">{r.itemType} · {r.itemSlug}</span>
                              <span>{r.rating}★</span>
                              <span>{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            </div>
                          </div>
                          <button type="button" className="admin-danger-btn" onClick={() => removeReview(r._id)} disabled={busyId === r._id}>
                            {busyId === r._id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                        {r.comment && <p className="gt-review-comment">{r.comment}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'bookings' && (
              <div className="dash-card dash-card-wide">
                <div className="dash-card-head">
                  <h2>All Trip Plans</h2>
                  <span className="admin-count">{bookings.length} total</span>
                </div>
                {bookings.length === 0 ? (
                  <p className="dash-empty">No trip plans have been added yet.</p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Traveller</th>
                          <th>Destination</th>
                          <th>Date</th>
                          <th>Tourists</th>
                          <th>Notes</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b._id}>
                            <td>{b.userName}<br /><span className="admin-subtext">{b.userEmail}</span></td>
                            <td>{b.destination}</td>
                            <td>{b.travelDate ? new Date(b.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}</td>
                            <td>{b.tourists || 1}</td>
                            <td>{b.notes || '—'}</td>
                            <td>
                              <button type="button" className="admin-danger-btn" onClick={() => removeBooking(b.userId, b._id)} disabled={busyId === b._id}>
                                {busyId === b._id ? 'Removing...' : 'Cancel'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'places' && (
              <div className="dash-card dash-card-wide">
                {placeView.mode === 'list' ? (
                  <>
                    <div className="dash-card-head">
                      <h2>Places ({places.length})</h2>
                      <button type="button" className="dash-btn-primary" onClick={() => setPlaceView({ mode: 'create' })}>
                        + Add Place
                      </button>
                    </div>

                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Slug</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {places.map((p) => (
                            <tr key={p._id}>
                              <td>{p.heroImg && <img className="admin-thumb" src={resolveImg(p.heroImg)} alt={p.name} />}</td>
                              <td><Link to={`/place/${p.slug}`}>{p.name}</Link></td>
                              <td>{CATEGORY_META[p.category]?.emoji} {CATEGORY_META[p.category]?.label}</td>
                              <td><span className="admin-subtext">{p.slug}</span></td>
                              <td className="admin-actions-cell">
                                <button type="button" className="admin-edit-btn" onClick={() => { setFormError(''); setPlaceView({ mode: 'edit', place: p }) }}>
                                  Edit
                                </button>
                                <button type="button" className="admin-danger-btn" onClick={() => deletePlace(p)} disabled={busyId === p._id}>
                                  {busyId === p._id ? 'Deleting...' : 'Delete'}
                                </button>
                              </td>
                            </tr>
                          ))}
                          {places.length === 0 && (
                            <tr><td colSpan={5} className="dash-empty">No places yet — add your first one above.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="admin-table-wrap" style={{ marginTop: 28 }}>
                      <table className="admin-table">
                        <thead>
                          <tr><th>Category</th><th>Places Listed</th><th>Public Page</th></tr>
                        </thead>
                        <tbody>
                          {categoryCounts.map((c) => (
                            <tr key={c.id}>
                              <td>{c.emoji} {c.label}</td>
                              <td>{c.count}</td>
                              <td><Link to={c.link}>{c.link}</Link></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dash-card-head">
                      <h2>{placeView.mode === 'edit' ? `Edit "${placeView.place.name}"` : 'Add a New Place'}</h2>
                    </div>
                    <PlaceForm
                      key={placeView.mode === 'edit' ? placeView.place._id : 'create'}
                      initialPlace={placeView.mode === 'edit' ? placeView.place : null}
                      submitting={formSubmitting}
                      serverError={formError}
                      onSubmit={submitPlace}
                      onCancel={() => { setFormError(''); setPlaceView({ mode: 'list' }) }}
                    />
                  </>
                )}
              </div>
            )}

            {tab === 'hotels' && (
              <div className="dash-card dash-card-wide">
                {hotelView.mode === 'list' ? (
                  <>
                    <div className="dash-card-head">
                      <h2>Hotels ({hotels.length})</h2>
                      <button type="button" className="dash-btn-primary" onClick={() => setHotelView({ mode: 'create' })}>
                        + Add Hotel
                      </button>
                    </div>

                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Rating</th>
                            <th>Slug</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {hotels.map((h) => (
                            <tr key={h._id}>
                              <td>{h.heroImg && <img className="admin-thumb" src={resolveImg(h.heroImg)} alt={h.name} />}</td>
                              <td><Link to={`/hotel/${h.slug}`}>{h.name}</Link></td>
                              <td>{h.priceRange} {h.priceUnit}</td>
                              <td>{h.rating}★ ({h.reviewCount})</td>
                              <td><span className="admin-subtext">{h.slug}</span></td>
                              <td className="admin-actions-cell">
                                <button type="button" className="admin-edit-btn" onClick={() => { setFormError(''); setHotelView({ mode: 'edit', hotel: h }) }}>
                                  Edit
                                </button>
                                <button type="button" className="admin-danger-btn" onClick={() => deleteHotel(h)} disabled={busyId === h._id}>
                                  {busyId === h._id ? 'Deleting...' : 'Delete'}
                                </button>
                              </td>
                            </tr>
                          ))}
                          {hotels.length === 0 && (
                            <tr><td colSpan={6} className="dash-empty">No hotels yet — add your first one above.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dash-card-head">
                      <h2>{hotelView.mode === 'edit' ? `Edit "${hotelView.hotel.name}"` : 'Add a New Hotel'}</h2>
                    </div>
                    <HotelForm
                      key={hotelView.mode === 'edit' ? hotelView.hotel._id : 'create'}
                      initialHotel={hotelView.mode === 'edit' ? hotelView.hotel : null}
                      submitting={formSubmitting}
                      serverError={formError}
                      onSubmit={submitHotel}
                      onCancel={() => { setFormError(''); setHotelView({ mode: 'list' }) }}
                    />
                  </>
                )}
              </div>
            )}

            {tab === 'events' && (
              <div className="dash-card dash-card-wide">
                {eventView.mode === 'list' ? (
                  <>
                    <div className="dash-card-head">
                      <h2>Events ({events.length})</h2>
                      <button type="button" className="dash-btn-primary" onClick={() => setEventView({ mode: 'create' })}>
                        + Add Event
                      </button>
                    </div>

                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Poster</th>
                            <th>Title</th>
                            <th>Dates</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {events.map((ev) => (
                            <tr key={ev._id}>
                              <td>{ev.posterImg && <img className="admin-thumb" src={resolveImg(ev.posterImg)} alt={ev.title} />}</td>
                              <td>
                                <Link to={`/events/${ev.slug}`}>{ev.title}</Link>
                                {ev.isSample && <span className="admin-subtext" style={{ display: 'block' }}>Demo / Sample Event</span>}
                              </td>
                              <td>
                                {new Date(ev.startDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })}
                              </td>
                              <td>{ev.location}</td>
                              <td><span className="admin-badge">{ev.status}</span></td>
                              <td className="admin-actions-cell">
                                <button type="button" className="admin-edit-btn" onClick={() => { setFormError(''); setEventView({ mode: 'edit', event: ev }) }}>
                                  Edit
                                </button>
                                <button type="button" className="admin-danger-btn" onClick={() => deleteEvent(ev)} disabled={busyId === ev._id}>
                                  {busyId === ev._id ? 'Deleting...' : 'Delete'}
                                </button>
                              </td>
                            </tr>
                          ))}
                          {events.length === 0 && (
                            <tr><td colSpan={6} className="dash-empty">No events yet — add your first one above.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dash-card-head">
                      <h2>{eventView.mode === 'edit' ? `Edit "${eventView.event.title}"` : 'Add a New Event'}</h2>
                    </div>
                    <EventForm
                      key={eventView.mode === 'edit' ? eventView.event._id : 'create'}
                      initialEvent={eventView.mode === 'edit' ? eventView.event : null}
                      submitting={formSubmitting}
                      serverError={formError}
                      onSubmit={submitEvent}
                      onCancel={() => { setFormError(''); setEventView({ mode: 'list' }) }}
                    />
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
