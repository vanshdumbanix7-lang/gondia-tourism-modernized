import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { API_URL, authFetch, getUser, isAuthenticated } from '../utils/auth.js'
import StarRating from './StarRating.jsx'
import '../styles/reviews.css'

/**
 * Ratings & reviews for a single place or hotel.
 * itemType: "place" | "hotel", itemSlug: the place/hotel slug.
 * Anyone can read reviews; only signed-in users can post one (one per
 * item per user — posting again edits their existing review).
 */
export default function ReviewSection({ itemType, itemSlug, itemName }) {
  const navigate = useNavigate()
  const location = useLocation()
  const loggedIn = isAuthenticated()
  const currentUser = getUser()

  const [reviews, setReviews] = useState([])
  const [average, setAverage] = useState(0)
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [ratingInput, setRatingInput] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch(`${API_URL}/api/reviews/${itemType}/${itemSlug}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        if (data.success) {
          setReviews(data.reviews)
          setAverage(data.average)
          setCount(data.count)
        } else {
          setError('Could not load reviews right now.')
        }
      })
      .catch(() => !cancelled && setError('Could not reach the server for reviews.'))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [itemType, itemSlug])

  const myReview = reviews.find((r) => r.user === currentUser?.id)

  const startForm = () => {
    if (!loggedIn) {
      navigate('/signin', { state: { from: location.pathname } })
      return
    }
    setRatingInput(myReview?.rating || 0)
    setComment(myReview?.comment || '')
    setFormOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!ratingInput) return
    setSubmitting(true)
    setError('')
    try {
      const res = await authFetch(`/api/reviews/${itemType}/${itemSlug}`, {
        method: 'POST',
        body: JSON.stringify({ rating: ratingInput, comment }),
      })
      const data = await res.json()
      if (data.success) {
        setReviews(data.reviews)
        setAverage(data.average)
        setCount(data.count)
        setFormOpen(false)
      } else {
        setError(data.message || 'Could not post your review.')
      }
    } catch {
      setError('Could not reach the server. Try again in a moment.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!myReview) return
    setSubmitting(true)
    try {
      const res = await authFetch(`/api/reviews/${myReview._id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setReviews(data.reviews)
        setAverage(data.average)
        setCount(data.count)
        setFormOpen(false)
      }
    } catch {
      setError('Could not remove your review right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="gt-reviews" id="reviews">
      <div className="gt-reviews-head">
        <div>
          <h3>Ratings &amp; Reviews</h3>
          {count > 0 ? (
            <div className="gt-reviews-summary">
              <StarRating value={average} />
              <span className="gt-reviews-avg">{average.toFixed(1)}</span>
              <span className="gt-reviews-count">
                · {count} review{count > 1 ? 's' : ''}
              </span>
            </div>
          ) : (
            !loading && <p className="gt-reviews-empty-summary">No reviews yet — be the first to rate {itemName || 'this'}.</p>
          )}
        </div>

        {!formOpen && (
          <button type="button" className="dash-btn-primary" onClick={startForm}>
            {myReview ? 'Edit Your Review' : 'Write a Review'}
          </button>
        )}
      </div>

      {error && <p className="dash-error">{error}</p>}

      {formOpen && (
        <form className="gt-review-form" onSubmit={handleSubmit}>
          <label className="gt-review-form-label">Your rating</label>
          <StarRating value={ratingInput} interactive size={26} onChange={setRatingInput} />
          <textarea
            placeholder={`Share what you liked (or didn't) about ${itemName || 'this place'}...`}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={800}
            rows={4}
          />
          <div className="gt-review-form-actions">
            <button type="submit" className="dash-btn-primary" disabled={submitting || !ratingInput}>
              {submitting ? 'Saving...' : myReview ? 'Update Review' : 'Post Review'}
            </button>
            <button type="button" className="dash-btn-ghost" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            {myReview && (
              <button type="button" className="gt-review-delete" onClick={handleDelete} disabled={submitting}>
                Delete my review
              </button>
            )}
          </div>
        </form>
      )}

      {loading ? (
        <p className="dash-loading">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="dash-empty">Nothing here yet. Reviews from fellow travellers will show up here.</p>
      ) : (
        <ul className="gt-review-list">
          {reviews.map((r) => (
            <li key={r._id} className="gt-review-card">
              <div className="gt-review-card-head">
                <div className="gt-review-avatar">{r.userName?.[0]?.toUpperCase() || '?'}</div>
                <div>
                  <strong>{r.userName}</strong>
                  <div className="gt-review-card-meta">
                    <StarRating value={r.rating} size={14} />
                    <span>{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
                {r.user === currentUser?.id && (
                  <button type="button" className="gt-review-delete gt-review-delete-inline" onClick={handleDelete} disabled={submitting}>
                    Delete
                  </button>
                )}
              </div>
              {r.comment && <p className="gt-review-comment">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}

      {!loggedIn && !formOpen && (
        <p className="gt-review-signin-hint">
          <Link to="/signin" state={{ from: location.pathname }}>
            Sign in
          </Link>{' '}
          to leave your own rating and review.
        </p>
      )}
    </section>
  )
}
