import { useState } from 'react'
import { resolveImg } from '../../utils/image.js'

const CATEGORY_OPTIONS = [
  { value: 'celebration', label: 'Celebration' },
  { value: 'festival', label: 'Festival' },
  { value: 'eco-tourism', label: 'Eco-Tourism' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'fair', label: 'Local Fair' },
  { value: 'adventure', label: 'Adventure' },
]

function toDateInputValue(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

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
    title: '',
    category: 'celebration',
    posterImg: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    location: '',
    shortDescription: '',
    description: '',
    highlights: '',
    organizer: '',
    entryInfo: '',
    isSample: false,
  }
}

export function eventToFormState(event) {
  if (!event) return emptyForm()
  return {
    slug: event.slug || '',
    title: event.title || '',
    category: event.category || 'celebration',
    posterImg: event.posterImg || '',
    startDate: toDateInputValue(event.startDate),
    endDate: toDateInputValue(event.endDate || event.startDate),
    startTime: event.startTime || '',
    endTime: event.endTime || '',
    location: event.location || '',
    shortDescription: event.shortDescription || '',
    description: arrayToLines(event.description),
    highlights: arrayToLines(event.highlights),
    organizer: event.organizer || '',
    entryInfo: event.entryInfo || '',
    isSample: Boolean(event.isSample),
  }
}

export default function EventForm({ initialEvent, onCancel, onSubmit, submitting, serverError }) {
  const [form, setForm] = useState(() => eventToFormState(initialEvent))
  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      slug: form.slug.trim(),
      title: form.title.trim(),
      category: form.category,
      posterImg: form.posterImg.trim(),
      startDate: form.startDate,
      endDate: form.endDate || form.startDate,
      startTime: form.startTime.trim(),
      endTime: form.endTime.trim(),
      location: form.location.trim(),
      shortDescription: form.shortDescription.trim(),
      description: linesToArray(form.description),
      highlights: linesToArray(form.highlights),
      organizer: form.organizer.trim(),
      entryInfo: form.entryInfo.trim(),
      isSample: form.isSample,
    })
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {serverError && <p className="form-error admin-form-error">{serverError}</p>}

      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Event Title *</span>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="e.g. New Year Party at Jalaram Lawns"
          />
        </label>

        <label className="admin-field">
          <span>Slug</span>
          <input
            type="text"
            value={form.slug}
            onChange={(e) => set('slug', e.target.value)}
            placeholder="auto-generated from title if left blank"
          />
        </label>

        <label className="admin-field">
          <span>Category</span>
          <select value={form.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <label className="admin-field">
          <span>Location *</span>
          <input
            type="text"
            required
            value={form.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="e.g. Jalaram Lawns, Gondia"
          />
        </label>

        <label className="admin-field">
          <span>Start Date *</span>
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => set('startDate', e.target.value)}
          />
        </label>

        <label className="admin-field">
          <span>End Date</span>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => set('endDate', e.target.value)}
          />
        </label>

        <label className="admin-field">
          <span>Start Time</span>
          <input
            type="text"
            value={form.startTime}
            onChange={(e) => set('startTime', e.target.value)}
            placeholder="e.g. 8:00 PM"
          />
        </label>

        <label className="admin-field">
          <span>End Time</span>
          <input
            type="text"
            value={form.endTime}
            onChange={(e) => set('endTime', e.target.value)}
            placeholder="e.g. 12:30 AM"
          />
        </label>

        <label className="admin-field">
          <span>Organizer</span>
          <input
            type="text"
            value={form.organizer}
            onChange={(e) => set('organizer', e.target.value)}
          />
        </label>

        <label className="admin-field">
          <span>Entry Info</span>
          <input
            type="text"
            value={form.entryInfo}
            onChange={(e) => set('entryInfo', e.target.value)}
            placeholder="e.g. Open entry / Pass required"
          />
        </label>

        <label className="admin-field admin-field-wide">
          <span>Poster Image URL</span>
          <input
            type="text"
            value={form.posterImg}
            onChange={(e) => set('posterImg', e.target.value)}
            placeholder="https://... or /uploads/seed/..."
          />
          {form.posterImg && <img className="admin-img-preview" src={resolveImg(form.posterImg)} alt="Event poster preview" />}
        </label>

        <label className="admin-field admin-field-wide">
          <span>Short Description</span>
          <textarea
            rows={2}
            value={form.shortDescription}
            onChange={(e) => set('shortDescription', e.target.value)}
          />
        </label>

        <label className="admin-field admin-field-wide">
          <span>Full Description (one paragraph per line)</span>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </label>

        <label className="admin-field admin-field-wide">
          <span>Highlights (one per line)</span>
          <textarea
            rows={3}
            value={form.highlights}
            onChange={(e) => set('highlights', e.target.value)}
          />
        </label>

        <label className="admin-field admin-field-wide" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <input
            type="checkbox"
            checked={form.isSample}
            onChange={(e) => set('isSample', e.target.checked)}
            style={{ width: 'auto' }}
          />
          <span>Mark as Sample / Demo Event</span>
        </label>
      </div>

      <div className="admin-form-actions">
        <button type="submit" className="dash-btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : initialEvent ? 'Save Changes' : 'Add Event'}
        </button>
        <button type="button" className="dash-btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
