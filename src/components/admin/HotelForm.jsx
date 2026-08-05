import { useState } from 'react'
import { resolveImg } from '../../utils/image.js'

function arrayToLines(arr) {
  return Array.isArray(arr) ? arr.join('\n') : ''
}
function linesToArray(text) {
  return String(text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
}

function emptyForm() {
  return {
    slug: '',
    name: '',
    tagline: '',
    heroImg: '',
    gallery: '',
    summary: '',
    description: '',
    amenities: '',
    priceRange: '',
    priceUnit: 'per night',
    rating: '4.5',
    reviewCount: '0',
    info: { address: '', distance: '', phone: '', email: '', checkIn: '', checkOut: '', roomTypes: '' },
  }
}

export function hotelToFormState(hotel) {
  if (!hotel) return emptyForm()
  return {
    slug: hotel.slug || '',
    name: hotel.name || '',
    tagline: hotel.tagline || '',
    heroImg: hotel.heroImg || '',
    gallery: arrayToLines(hotel.gallery),
    summary: hotel.summary || '',
    description: arrayToLines(hotel.description),
    amenities: arrayToLines(hotel.amenities),
    priceRange: hotel.priceRange || '',
    priceUnit: hotel.priceUnit || 'per night',
    rating: hotel.rating != null ? String(hotel.rating) : '4.5',
    reviewCount: hotel.reviewCount != null ? String(hotel.reviewCount) : '0',
    info: {
      address: hotel.info?.address || '',
      distance: hotel.info?.distance || '',
      phone: hotel.info?.phone || '',
      email: hotel.info?.email || '',
      checkIn: hotel.info?.checkIn || '',
      checkOut: hotel.info?.checkOut || '',
      roomTypes: hotel.info?.roomTypes || '',
    },
  }
}

export default function HotelForm({ initialHotel, onCancel, onSubmit, submitting, serverError }) {
  const [form, setForm] = useState(() => hotelToFormState(initialHotel))

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }))
  const setInfo = (field, value) => setForm((f) => ({ ...f, info: { ...f.info, [field]: value } }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      slug: form.slug.trim(),
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      heroImg: form.heroImg.trim(),
      gallery: linesToArray(form.gallery),
      summary: form.summary.trim(),
      description: linesToArray(form.description),
      amenities: linesToArray(form.amenities),
      priceRange: form.priceRange.trim(),
      priceUnit: form.priceUnit.trim() || 'per night',
      rating: Number(form.rating) || 0,
      reviewCount: Number(form.reviewCount) || 0,
      info: form.info,
    })
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {serverError && <p className="form-error admin-form-error">{serverError}</p>}

      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Name *</span>
          <input type="text" required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Hotel Grand Gondia" />
        </label>

        <label className="admin-field">
          <span>Slug</span>
          <input type="text" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto-generated from name if left blank" />
        </label>

        <label className="admin-field admin-field-wide">
          <span>Tagline</span>
          <input type="text" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Short one-line hook" />
        </label>

        <label className="admin-field">
          <span>Price range</span>
          <input type="text" value={form.priceRange} onChange={(e) => set('priceRange', e.target.value)} placeholder="e.g. ₹2,500 - ₹4,500" />
        </label>
        <label className="admin-field">
          <span>Price unit</span>
          <input type="text" value={form.priceUnit} onChange={(e) => set('priceUnit', e.target.value)} placeholder="per night" />
        </label>
        <label className="admin-field">
          <span>Rating (0-5)</span>
          <input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => set('rating', e.target.value)} />
        </label>
        <label className="admin-field">
          <span>Review count</span>
          <input type="number" min="0" step="1" value={form.reviewCount} onChange={(e) => set('reviewCount', e.target.value)} />
        </label>
      </div>

      <fieldset className="admin-fieldset">
        <legend>Images</legend>
        <div className="admin-form-grid">
          <label className="admin-field admin-field-wide">
            <span>Hero image URL</span>
            <input type="url" value={form.heroImg} onChange={(e) => set('heroImg', e.target.value)} placeholder="https://..." />
            {form.heroImg && <img className="admin-img-preview" src={resolveImg(form.heroImg)} alt="Hero preview" />}
          </label>

          <label className="admin-field admin-field-wide">
            <span>Gallery image URLs (one per line)</span>
            <textarea rows={3} value={form.gallery} onChange={(e) => set('gallery', e.target.value)} placeholder={'https://...\nhttps://...'} />
          </label>
        </div>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Content</legend>
        <label className="admin-field admin-field-wide">
          <span>Summary (shown on cards)</span>
          <textarea rows={2} value={form.summary} onChange={(e) => set('summary', e.target.value)} />
        </label>
        <label className="admin-field admin-field-wide">
          <span>Description (one paragraph per line)</span>
          <textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
        </label>
        <label className="admin-field admin-field-wide">
          <span>Amenities (one per line)</span>
          <textarea rows={3} value={form.amenities} onChange={(e) => set('amenities', e.target.value)} placeholder={'Free WiFi\nSwimming Pool\nParking'} />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Stay info</legend>
        <div className="admin-form-grid">
          <label className="admin-field admin-field-wide">
            <span>Address</span>
            <input type="text" value={form.info.address} onChange={(e) => setInfo('address', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Distance</span>
            <input type="text" value={form.info.distance} onChange={(e) => setInfo('distance', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Phone</span>
            <input type="text" value={form.info.phone} onChange={(e) => setInfo('phone', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Email</span>
            <input type="email" value={form.info.email} onChange={(e) => setInfo('email', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Check-in</span>
            <input type="text" value={form.info.checkIn} onChange={(e) => setInfo('checkIn', e.target.value)} placeholder="e.g. 12:00 PM" />
          </label>
          <label className="admin-field">
            <span>Check-out</span>
            <input type="text" value={form.info.checkOut} onChange={(e) => setInfo('checkOut', e.target.value)} placeholder="e.g. 10:00 AM" />
          </label>
          <label className="admin-field admin-field-wide">
            <span>Room types</span>
            <input type="text" value={form.info.roomTypes} onChange={(e) => setInfo('roomTypes', e.target.value)} />
          </label>
        </div>
      </fieldset>

      <div className="admin-form-actions">
        <button type="submit" className="dash-btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : initialHotel ? 'Save Changes' : 'Add Hotel'}
        </button>
        <button type="button" className="dash-btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
