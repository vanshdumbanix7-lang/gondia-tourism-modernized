import { useState } from 'react'
import { resolveImg } from '../../utils/image.js'

const CATEGORY_OPTIONS = [
  { value: 'waterfalls', label: '💧 Waterfalls' },
  { value: 'nature-wildlife', label: '🌿 Rich Nature and Wildlife' },
  { value: 'funparks', label: '🎢 Family Fun & Fun Parks' },
]

const TYPE_OPTIONS = [
  { value: '', label: '— none —' },
  { value: 'wildlife', label: 'Wildlife (safari / sanctuary)' },
  { value: 'nature', label: 'Nature (forest / lake)' },
]

// Textarea <-> array helpers: the DB stores these fields as arrays of
// strings (one paragraph, highlight, tip, etc. per entry); the admin form
// edits them as a plain textarea, one item per line.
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
    category: 'waterfalls',
    type: '',
    name: '',
    tagline: '',
    heroImg: '',
    gallery: '',
    summary: '',
    description: '',
    highlights: '',
    thingsToDo: '',
    tips: '',
    info: { location: '', distance: '', bestTime: '', timings: '', entryFee: '', duration: '' },
  }
}

export function placeToFormState(place) {
  if (!place) return emptyForm()
  return {
    slug: place.slug || '',
    category: place.category || 'waterfalls',
    type: place.type || '',
    name: place.name || '',
    tagline: place.tagline || '',
    heroImg: place.heroImg || '',
    gallery: arrayToLines(place.gallery),
    summary: place.summary || '',
    description: arrayToLines(place.description),
    highlights: arrayToLines(place.highlights),
    thingsToDo: arrayToLines(place.thingsToDo),
    tips: arrayToLines(place.tips),
    info: {
      location: place.info?.location || '',
      distance: place.info?.distance || '',
      bestTime: place.info?.bestTime || '',
      timings: place.info?.timings || '',
      entryFee: place.info?.entryFee || '',
      duration: place.info?.duration || '',
    },
  }
}

export default function PlaceForm({ initialPlace, onCancel, onSubmit, submitting, serverError }) {
  const [form, setForm] = useState(() => placeToFormState(initialPlace))

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }))
  const setInfo = (field, value) => setForm((f) => ({ ...f, info: { ...f.info, [field]: value } }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      slug: form.slug.trim(),
      category: form.category,
      type: form.category === 'nature-wildlife' ? form.type || null : null,
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      heroImg: form.heroImg.trim(),
      gallery: linesToArray(form.gallery),
      summary: form.summary.trim(),
      description: linesToArray(form.description),
      highlights: linesToArray(form.highlights),
      thingsToDo: linesToArray(form.thingsToDo),
      tips: linesToArray(form.tips),
      info: form.info,
    })
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {serverError && <p className="form-error admin-form-error">{serverError}</p>}

      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Name *</span>
          <input type="text" required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Godri Waterfall" />
        </label>

        <label className="admin-field">
          <span>Slug</span>
          <input type="text" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto-generated from name if left blank" />
        </label>

        <label className="admin-field">
          <span>Category *</span>
          <select value={form.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORY_OPTIONS.map((o) => (
              <option value={o.value} key={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        {form.category === 'nature-wildlife' && (
          <label className="admin-field">
            <span>Type</span>
            <select value={form.type} onChange={(e) => set('type', e.target.value)}>
              {TYPE_OPTIONS.map((o) => (
                <option value={o.value} key={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
        )}

        <label className="admin-field admin-field-wide">
          <span>Tagline</span>
          <input type="text" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Short one-line hook" />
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
          <span>Highlights (one per line)</span>
          <textarea rows={3} value={form.highlights} onChange={(e) => set('highlights', e.target.value)} />
        </label>
        <label className="admin-field admin-field-wide">
          <span>Things to do (one per line)</span>
          <textarea rows={3} value={form.thingsToDo} onChange={(e) => set('thingsToDo', e.target.value)} />
        </label>
        <label className="admin-field admin-field-wide">
          <span>Visitor tips (one per line)</span>
          <textarea rows={3} value={form.tips} onChange={(e) => set('tips', e.target.value)} />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Trip info</legend>
        <div className="admin-form-grid">
          <label className="admin-field">
            <span>Location</span>
            <input type="text" value={form.info.location} onChange={(e) => setInfo('location', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Distance</span>
            <input type="text" value={form.info.distance} onChange={(e) => setInfo('distance', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Best time</span>
            <input type="text" value={form.info.bestTime} onChange={(e) => setInfo('bestTime', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Timings</span>
            <input type="text" value={form.info.timings} onChange={(e) => setInfo('timings', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Entry fee</span>
            <input type="text" value={form.info.entryFee} onChange={(e) => setInfo('entryFee', e.target.value)} />
          </label>
          <label className="admin-field">
            <span>Suggested duration</span>
            <input type="text" value={form.info.duration} onChange={(e) => setInfo('duration', e.target.value)} />
          </label>
        </div>
      </fieldset>

      <div className="admin-form-actions">
        <button type="submit" className="dash-btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : initialPlace ? 'Save Changes' : 'Add Place'}
        </button>
        <button type="button" className="dash-btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
