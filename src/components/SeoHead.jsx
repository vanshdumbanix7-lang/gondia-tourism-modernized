import { useEffect } from 'react'

export const SITE_ORIGIN =
  (typeof window !== 'undefined' && window.location.origin) ||
  'https://gondia-tourism-modernized.vercel.app'

const CANONICAL_BASE = 'https://gondia-tourism-modernized.vercel.app'

function upsertMeta(selector, attrs, content) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Updates per-route document title, meta description, canonical link,
 * Open Graph / Twitter tags, robots directive, and JSON-LD structured data
 * for Search Engines (SEO), Answer Engines (AEO) and Generative Engines (GEO).
 */
export default function SeoHead({
  title,
  description,
  path = '/',
  image,
  type = 'website',
  noindex = false,
  schema = null,
}) {
  const fullTitle = title ? `${title} | Gondia Tourism` : 'Gondia Tourism — Forests, Wildlife & Waterfalls of Maharashtra'
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const canonicalUrl = `${CANONICAL_BASE}${cleanPath}`
  const serializedSchema = schema ? JSON.stringify(schema) : ''

  useEffect(() => {
    document.title = fullTitle

    if (description) {
      upsertMeta('meta[name="description"]', { name: 'description' }, description)
      upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description)
      upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description)
    }

    upsertMeta('meta[name="robots"]', { name: 'robots' }, noindex ? 'noindex, nofollow' : 'index, follow')
    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, type)
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, 'Gondia Tourism')
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, fullTitle)
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl)
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image')
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, fullTitle)

    if (image) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image' }, image)
      upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, image)
    }

    upsertLink('canonical', canonicalUrl)

    // Replace route-specific JSON-LD nodes cleanly
    document.head.querySelectorAll('script[data-gt-seo="true"]').forEach((n) => n.remove())
    if (serializedSchema) {
      const items = Array.isArray(schema) ? schema : [schema]
      items.forEach((item) => {
        if (!item) return
        const script = document.createElement('script')
        script.type = 'application/ld+json'
        script.setAttribute('data-gt-seo', 'true')
        script.textContent = JSON.stringify(item)
        document.head.appendChild(script)
      })
    }

    return () => {
      document.head.querySelectorAll('script[data-gt-seo="true"]').forEach((n) => n.remove())
    }
  }, [fullTitle, description, canonicalUrl, image, type, noindex, serializedSchema, schema])

  return null
}
