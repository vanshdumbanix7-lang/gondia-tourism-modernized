import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authFetch, clearAuth, getUser, updateStoredUser } from '../utils/auth.js'
import { CATEGORY_META } from '../data/categoryMeta.js'
import { fetchPlaces } from '../api/places.js'
import { fetchHotels } from '../api/hotels.js'
import { resolveImg } from '../utils/image.js'
import StarRating from '../components/StarRating.jsx'
import SeoHead from '../components/SeoHead.jsx'
import '../styles/dashboard.css'
import '../styles/reviews.css'

const DESTINATION_OPTIONS = [
  { value: '', label: 'Choose a destination' },
  ...Object.entries(CATEGORY_META).map(([id, meta]) => ({ value: meta.label, label: `${meta.emoji} ${meta.label}` })),
  { value: 'Hotels & Stays', label: '🏨 Hotels & Stays' },
]

const ICONS = {
  overview: <path d="M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-4H4z" />,
  profile: <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4.5 20a7.5 7.5 0 0 1 15 0" />,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />,
  trip: <path d="M7 3v3M17 3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" />,
  star: <path d="M12 2.5l2.9 6.2 6.6.7-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.7z" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  logout: <><path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4" /><path d="M16 17l5-5-5-5M21 12H9" /></>,
}

function Icon({ name, size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name]}
    </svg>
  )
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function resolveFavorite(key, placesBySlug, hotelsBySlug) {
  const [type, slug] = key.split(':')
  if (type === 'place') {
    const place = placesBySlug.get(slug)
    return place ? { type, slug, name: place.name, img: resolveImg(place.heroImg), to: `/place/${slug}`, sub: CATEGORY_META[place.category]?.label } : null
  }
  if (type === 'hotel') {
    const hotel = hotelsBySlug.get(slug)
    return hotel ? { type, slug, name: hotel.name, img: resolveImg(hotel.heroImg), to: `/hotel/${slug}`, sub: `${hotel.priceRange} ${hotel.priceUnit}` } : null
  }
  return null
}

function resolveReviewItem(review, placesBySlug, hotelsBySlug) {
  if (review.itemType === 'place') {
    const place = placesBySlug.get(review.itemSlug)
    return place ? { name: place.name, to: `/place/${place.slug}`, sub: CATEGORY_META[place.category]?.label } : { name: review.itemSlug, to: '/tourism' }
  }
  const hotel = hotelsBySlug.get(review.itemSlug)
  return hotel ? { name: hotel.name, to: `/hotel/${hotel.slug}`, sub: 'Hotel' } : { name: review.itemSlug, to: '/hotel' }
}

const TABS = [
  { id: 'overview', label: 'Dashboard', icon: 'overview' },
  { id: 'profile', label: 'My Profile', icon: 'profile' },
  { id: 'saved', label: 'Saved Places', icon: 'heart' },
  { id: 'trips', label: 'Trip Plans', icon: 'trip' },
  { id: 'reviews', label: 'My Reviews', icon: 'star' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getUser())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('overview')

  const [editing, setEditing] = useState(false)
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', phone: '' })
  const [savingProfile, setSavingProfile] = useState(false)

  const [favorites, setFavorites] = useState([])
  const [bookings, setBookings] = useState([])
  const [bookingForm, setBookingForm] = useState({ destination: '', travelDate: '', tourists: 1, notes: '' })
  const [addingBooking, setAddingBooking] = useState(false)

  const [places, setPlaces] = useState([])
  const [hotels, setHotels] = useState([])

  const [myReviews, setMyReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [deletingReviewId, setDeletingReviewId] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const [meRes, favRes, bookRes, reviewsRes, placesData, hotelsData] = await Promise.all([
          authFetch('/api/me'),
          authFetch('/api/favorites'),
          authFetch('/api/bookings'),
          authFetch('/api/my-reviews'),
          fetchPlaces(),
          fetchHotels(),
        ])
        const [meData, favData, bookData, reviewsData] = await Promise.all([
          meRes.json(),
          favRes.json(),
          bookRes.json(),
          reviewsRes.json(),
        ])

        if (cancelled) return

        if (meData.success) {
          setUser(meData.user)
          updateStoredUser(meData.user)
          setProfileForm({
            firstName: meData.user.firstName || '',
            lastName: meData.user.lastName || '',
            phone: meData.user.phone || '',
          })
        }
        if (favData.success) setFavorites(favData.favorites)
        if (bookData.success) setBookings(bookData.bookings)
        if (reviewsData.success) setMyReviews(reviewsData.reviews)
        setPlaces(placesData)
        setHotels(hotelsData)

        if (!meData.success) setError('Could not load your profile. Try signing in again.')
      } catch (err) {
        if (!cancelled) setError('Could not reach the server. Is the backend running on port 5200?')
      } finally {
        if (!cancelled) {
          setLoading(false)
          setReviewsLoading(false)
        }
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

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const res = await authFetch('/api/me', { method: 'PUT', body: JSON.stringify(profileForm) })
      const data = await res.json()
      if (data.success) {
        setUser(data.user)
        updateStoredUser(data.user)
        setEditing(false)
      }
    } catch {
      setError('Could not save your profile changes right now.')
    } finally {
      setSavingProfile(false)
    }
  }

  const removeFavorite = async (key) => {
    setFavorites((prev) => prev.filter((k) => k !== key)) // optimistic
    try {
      const res = await authFetch(`/api/favorites/${encodeURIComponent(key)}`, { method: 'POST' })
      const data = await res.json()
      if (data.success) setFavorites(data.favorites)
    } catch {
      // leave optimistic removal in place; a refresh will resync
    }
  }

  const handleAddBooking = async (e) => {
    e.preventDefault()
    if (!bookingForm.destination) return
    setAddingBooking(true)
    try {
      const res = await authFetch('/api/bookings', { method: 'POST', body: JSON.stringify(bookingForm) })
      const data = await res.json()
      if (data.success) {
        setBookings(data.bookings)
        setBookingForm({ destination: '', travelDate: '', tourists: 1, notes: '' })
      }
    } catch {
      setError('Could not save your trip plan right now.')
    } finally {
      setAddingBooking(false)
    }
  }

  const removeBooking = async (id) => {
    setBookings((prev) => prev.filter((b) => b._id !== id)) // optimistic
    try {
      const res = await authFetch(`/api/bookings/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) setBookings(data.bookings)
    } catch {
      // leave optimistic removal
    }
  }

  const removeReview = async (id) => {
    setDeletingReviewId(id)
    setMyReviews((prev) => prev.filter((r) => r._id !== id)) // optimistic
    try {
      await authFetch(`/api/reviews/${id}`, { method: 'DELETE' })
    } catch {
      // leave optimistic removal; a refresh will resync
    } finally {
      setDeletingReviewId(null)
    }
  }

  const placesBySlug = new Map(places.map((p) => [p.slug, p]))
  const hotelsBySlug = new Map(hotels.map((h) => [h.slug, h]))

  const resolvedFavorites = favorites.map((k) => resolveFavorite(k, placesBySlug, hotelsBySlug)).filter(Boolean)
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || (user?.email?.[0] || 'G').toUpperCase()

  const upcomingTrips = bookings.filter((b) => !b.travelDate || new Date(b.travelDate) >= new Date(new Date().toDateString()))
  const avgRatingGiven = myReviews.length ? (myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length).toFixed(1) : null

  return (
    <div className="gt-dashboard">
      <SeoHead title="Traveller Dashboard" description="Manage your saved places, trip plans and reviews." path="/dashboard" noindex />
      <aside className="dash-sidebar">
        <Link to="/" className="dash-sidebar-logo">
          <span className="dash-sidebar-logo-mark">GT</span>
          <span>
            Gondia Tourism
            <small>Traveller workspace</small>
          </span>
        </Link>

        <nav className="dash-sidebar-nav">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`dash-nav-item${tab === t.id ? ' is-active' : ''}`} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} />
              {t.label}
            </button>
          ))}
          <Link to="/tourism" className="dash-nav-item dash-nav-item-link">
            <Icon name="compass" />
            Explore Gondia
          </Link>
        </nav>

        <button type="button" className="dash-logout-btn" onClick={handleLogout}>
          <Icon name="logout" />
          Logout
        </button>
      </aside>

      <div className="dash-content">
        <header className="dash-topbar">
          <div>
            <span className="dash-eyebrow">Traveller Dashboard</span>
            <h1>{greeting()}{user?.firstName ? `, ${user.firstName}` : ''}!</h1>
            <p className="dash-sub">Keep track of saved spots, trip plans, and the reviews you've shared.</p>
          </div>
          <div className="dash-user-chip">
            <div className="dash-avatar">{initials}</div>
            <div>
              <strong>{[user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Traveller'}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
        </header>

        {error && <p className="dash-error">{error}</p>}
        {loading ? (
          <p className="dash-loading">Loading your dashboard...</p>
        ) : (
          <>
            <div className="dash-stats-row">
              <div className="dash-stat-card">
                <div className="dash-stat-icon dash-stat-icon-rose"><Icon name="heart" /></div>
                <div>
                  <span className="dash-stat-value">{resolvedFavorites.length}</span>
                  <span className="dash-stat-label">Saved Places</span>
                </div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon dash-stat-icon-blue"><Icon name="trip" /></div>
                <div>
                  <span className="dash-stat-value">{upcomingTrips.length}</span>
                  <span className="dash-stat-label">Trip Plans</span>
                </div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon dash-stat-icon-gold"><Icon name="star" /></div>
                <div>
                  <span className="dash-stat-value">{myReviews.length}</span>
                  <span className="dash-stat-label">Reviews Written</span>
                </div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon dash-stat-icon-green"><Icon name="profile" /></div>
                <div>
                  <span className="dash-stat-value">{avgRatingGiven ?? '—'}</span>
                  <span className="dash-stat-label">Avg. Rating Given</span>
                </div>
              </div>
            </div>

            {tab === 'overview' && (
              <div className="dash-grid">
                <div className="dash-card dash-card-wide">
                  <div className="dash-card-head">
                    <h2>Saved Places</h2>
                    <button type="button" className="dash-link-btn" onClick={() => setTab('saved')}>View all</button>
                  </div>
                  {resolvedFavorites.length === 0 ? (
                    <p className="dash-empty">Nothing saved yet — tap "Save" on any place or hotel page to bookmark it here.</p>
                  ) : (
                    <div className="dash-fav-grid">
                      {resolvedFavorites.slice(0, 4).map((f) => (
                        <Link to={f.to} className="dash-fav-card" key={`${f.type}-${f.slug}`}>
                          <img src={f.img} alt={f.name} loading="lazy" />
                          <div className="dash-fav-body">
                            <span className="dash-fav-tag">{f.sub}</span>
                            <h4>{f.name}</h4>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="dash-card">
                  <div className="dash-card-head">
                    <h2>Upcoming Trips</h2>
                    <button type="button" className="dash-link-btn" onClick={() => setTab('trips')}>Manage</button>
                  </div>
                  {bookings.length === 0 ? (
                    <p className="dash-empty">No trips planned yet.</p>
                  ) : (
                    <ul className="dash-booking-list">
                      {bookings.slice(0, 3).map((b) => (
                        <li key={b._id} className="dash-booking-item">
                          <div>
                            <strong>{b.destination}</strong>
                            <span className="dash-booking-meta">
                              {b.travelDate ? new Date(b.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date TBD'}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="dash-card">
                  <div className="dash-card-head">
                    <h2>Recent Reviews</h2>
                    <button type="button" className="dash-link-btn" onClick={() => setTab('reviews')}>View all</button>
                  </div>
                  {myReviews.length === 0 ? (
                    <p className="dash-empty">You haven't reviewed anywhere yet — share your experience after your next trip.</p>
                  ) : (
                    <ul className="dash-review-mini-list">
                      {myReviews.slice(0, 3).map((r) => {
                        const item = resolveReviewItem(r, placesBySlug, hotelsBySlug)
                        return (
                          <li key={r._id}>
                            <Link to={item.to}>{item.name}</Link>
                            <StarRating value={r.rating} size={14} />
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>

                <div className="dash-card">
                  <h2>Explore More</h2>
                  <p>Discover new nature trails, waterfalls and hotels in Gondia.</p>
                  <div className="dash-explore-links">
                    <Link to="/waterfall">💧 Waterfalls</Link>
                    <Link to="/nature-wildlife">🌿 Nature &amp; Wildlife</Link>
                    <Link to="/funparks">🎢 Fun Parks</Link>
                    <Link to="/hotel">🏨 Hotels</Link>
                    <Link to="/events">📅 Events</Link>
                  </div>
                </div>
              </div>
            )}

            {tab === 'profile' && (
              <div className="dash-grid">
                <div className="dash-card dash-card-wide">
                  <div className="dash-card-head">
                    <h2>Profile</h2>
                    {!editing && (
                      <button type="button" className="dash-link-btn" onClick={() => setEditing(true)}>Edit</button>
                    )}
                  </div>

                  {!editing ? (
                    <dl className="dash-profile-list">
                      <div><dt>Name</dt><dd>{[user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Not set'}</dd></div>
                      <div><dt>Email</dt><dd>{user?.email}</dd></div>
                      <div><dt>Phone</dt><dd>{user?.phone || 'Not set'}</dd></div>
                      <div><dt>Member Since</dt><dd>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'}</dd></div>
                    </dl>
                  ) : (
                    <form className="dash-profile-form" onSubmit={handleProfileSave}>
                      <div className="dash-form-row">
                        <input
                          type="text"
                          placeholder="First Name"
                          value={profileForm.firstName}
                          onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        />
                        <input
                          type="text"
                          placeholder="Last Name"
                          value={profileForm.lastName}
                          onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        />
                      </div>
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      />
                      <div className="dash-form-actions">
                        <button type="submit" className="dash-btn-primary" disabled={savingProfile}>
                          {savingProfile ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button type="button" className="dash-btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {tab === 'saved' && (
              <div className="dash-grid">
                <div className="dash-card dash-card-wide">
                  <div className="dash-card-head">
                    <h2>Saved Places</h2>
                    <Link to="/tourism" className="dash-link-btn">Explore more</Link>
                  </div>

                  {resolvedFavorites.length === 0 ? (
                    <p className="dash-empty">Nothing saved yet — tap "Save" on any place or hotel page to bookmark it here.</p>
                  ) : (
                    <div className="dash-fav-grid">
                      {resolvedFavorites.map((f) => (
                        <div className="dash-fav-card-wrap" key={`${f.type}-${f.slug}`}>
                          <Link to={f.to} className="dash-fav-card">
                            <img src={f.img} alt={f.name} loading="lazy" />
                            <div className="dash-fav-body">
                              <span className="dash-fav-tag">{f.sub}</span>
                              <h4>{f.name}</h4>
                            </div>
                          </Link>
                          <button
                            type="button"
                            className="dash-fav-remove"
                            onClick={() => removeFavorite(`${f.type}:${f.slug}`)}
                            aria-label={`Remove ${f.name} from saved places`}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'trips' && (
              <div className="dash-grid">
                <div className="dash-card dash-card-wide">
                  <div className="dash-card-head">
                    <h2>My Trip Plans</h2>
                  </div>

                  <form className="dash-booking-form" onSubmit={handleAddBooking}>
                    <select
                      value={bookingForm.destination}
                      onChange={(e) => setBookingForm({ ...bookingForm, destination: e.target.value })}
                    >
                      {DESTINATION_OPTIONS.map((o) => (
                        <option value={o.value} key={o.label}>{o.label}</option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={bookingForm.travelDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, travelDate: e.target.value })}
                    />
                    <input
                      type="number"
                      min="1"
                      placeholder="Tourists"
                      value={bookingForm.tourists}
                      onChange={(e) => setBookingForm({ ...bookingForm, tourists: Number(e.target.value) })}
                    />
                    <input
                      type="text"
                      placeholder="Notes (optional)"
                      className="dash-booking-notes"
                      value={bookingForm.notes}
                      onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                    />
                    <button type="submit" className="dash-btn-primary" disabled={addingBooking || !bookingForm.destination}>
                      {addingBooking ? 'Adding...' : 'Add Trip'}
                    </button>
                  </form>

                  {bookings.length === 0 ? (
                    <p className="dash-empty">No trips planned yet — add one above to keep track of your Gondia itinerary.</p>
                  ) : (
                    <ul className="dash-booking-list">
                      {bookings.map((b) => (
                        <li key={b._id} className="dash-booking-item">
                          <div>
                            <strong>{b.destination}</strong>
                            <span className="dash-booking-meta">
                              {b.travelDate ? new Date(b.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date TBD'}
                              {' · '}{b.tourists || 1} tourist{(b.tourists || 1) > 1 ? 's' : ''}
                            </span>
                            {b.notes && <span className="dash-booking-notes-text">{b.notes}</span>}
                          </div>
                          <button type="button" className="dash-booking-remove" onClick={() => removeBooking(b._id)} aria-label="Remove trip plan">
                            ✕
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {tab === 'reviews' && (
              <div className="dash-grid">
                <div className="dash-card dash-card-wide">
                  <div className="dash-card-head">
                    <h2>My Reviews</h2>
                    <Link to="/tourism" className="dash-link-btn">Find somewhere to review</Link>
                  </div>

                  {reviewsLoading ? (
                    <p className="dash-loading">Loading your reviews...</p>
                  ) : myReviews.length === 0 ? (
                    <p className="dash-empty">You haven't written any reviews yet. Visit a place or hotel page and share your rating.</p>
                  ) : (
                    <ul className="gt-review-list">
                      {myReviews.map((r) => {
                        const item = resolveReviewItem(r, placesBySlug, hotelsBySlug)
                        return (
                          <li key={r._id} className="gt-review-card">
                            <div className="gt-review-card-head">
                              <div className="gt-review-avatar">{item.name?.[0]?.toUpperCase() || '?'}</div>
                              <div>
                                <Link to={item.to}><strong>{item.name}</strong></Link>
                                <div className="gt-review-card-meta">
                                  <StarRating value={r.rating} size={14} />
                                  <span>{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                className="gt-review-delete gt-review-delete-inline"
                                onClick={() => removeReview(r._id)}
                                disabled={deletingReviewId === r._id}
                              >
                                Delete
                              </button>
                            </div>
                            {r.comment && <p className="gt-review-comment">{r.comment}</p>}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
