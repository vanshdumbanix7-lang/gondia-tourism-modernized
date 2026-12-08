import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import homeImg from '../assets/home.jpeg'
import forestImg from '../assets/forest.jpg'
import kachargadImg from '../assets/kachargad.jpg'
import itiadohImg from '../assets/itiadoh.webp'
import cozyStayImg from '../assets/pro2.jpeg'

const SLIDES = [
  {
    id: 'gondia-overview',
    img: homeImg,
    alt: 'Lush green forest landscape and open skies in Gondia, Maharashtra',
    badge: 'Rice City of Maharashtra',
    title: 'Explore Gondia Tourism',
    description:
      'Waterfalls, wildlife sanctuaries, ancient caves and serene lake country — discover Maharashtra’s green heartland.',
    primaryCta: { label: 'Explore Now', to: '/tourism' },
    secondaryCta: { label: 'Find a Stay', to: '/hotel' },
  },
  {
    id: 'forest-wildlife',
    img: forestImg,
    alt: 'Dense forest canopy and woodland trails in Gondia district',
    badge: 'Nature & Wildlife',
    title: 'Wild Trails & Tiger Reserves',
    description:
      'Journey through Navegaon National Park, Nagzira Wildlife Sanctuary and quiet deciduous forest corridors.',
    primaryCta: { label: 'Discover Wildlife', to: '/nature-wildlife' },
    secondaryCta: { label: 'Plan Your Visit', to: '/tourism' },
  },
  {
    id: 'itiadoh-lakes',
    img: itiadohImg,
    alt: 'Itiadoh Dam reservoir surrounded by green hills near Gondia',
    badge: 'Lakes & Scenic Dams',
    title: 'Calm Waters at Itiadoh Dam',
    description:
      'Unwind beside expansive reservoirs, migratory bird habitats and golden-hour viewpoints across Gondia.',
    primaryCta: { label: 'Discover More', to: '/place/itiadoh-dam' },
    secondaryCta: { label: 'View Waterfalls', to: '/waterfall' },
  },
  {
    id: 'kachargadh-caves',
    img: kachargadImg,
    alt: 'Natural rock formations and entrance of Kachargadh Caves in Gondia',
    badge: 'Heritage & Adventure',
    title: 'Ancient Kachargadh Caves',
    description:
      'Trek through forested hills in Salekasa to explore one of the region’s oldest natural rock cave formations.',
    primaryCta: { label: 'Explore Caves', to: '/place/kachargadh-caves' },
    secondaryCta: { label: 'Upcoming Events', to: '/events' },
  },
  {
    id: 'stays-escapes',
    img: cozyStayImg,
    alt: 'Peaceful resort stay and landscaped grounds for travellers in Gondia',
    badge: 'Stays & Hospitality',
    title: 'Rest Easy in Lake Country',
    description:
      'Compare comfortable town hotels, family resorts and lakeside retreats close to Gondia’s top attractions.',
    primaryCta: { label: 'Browse Hotels', to: '/hotel' },
    secondaryCta: { label: 'Explore Fun Parks', to: '/funparks' },
  },
]

const AUTO_INTERVAL_MS = 6000

export default function HeroSlider() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const total = SLIDES.length

  const goTo = (index) => {
    setActive(((index % total) + total) % total)
  }

  useEffect(() => {
    if (paused) return undefined
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % total)
    }, AUTO_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [paused, total])

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(active - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(active + 1)
    }
  }

  const currentSlide = SLIDES[active]

  return (
    <section
      className="hero hero-slider"
      aria-roledescription="carousel"
      aria-label="Featured Gondia destinations"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={handleKeyDown}
    >
      <div className="hero-slides-track" aria-hidden="true">
        {SLIDES.map((slide, idx) => (
          <div key={slide.id} className={`hero-slide${idx === active ? ' is-active' : ''}`}>
            <img
              src={slide.img}
              alt={slide.alt}
              className="hero-slide-img"
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={idx === 0 ? 'high' : 'auto'}
            />
          </div>
        ))}
      </div>

      <div className="hero-content-wrap">
        <div className="overlay" key={currentSlide.id}>
          <span className="hero-badge">{currentSlide.badge}</span>
          <h1>{currentSlide.title}</h1>
          <p>{currentSlide.description}</p>
          <div className="hero-actions">
            <Link to={currentSlide.primaryCta.to} className="hero-btn-primary">
              {currentSlide.primaryCta.label}
            </Link>
            <Link to={currentSlide.secondaryCta.to} className="hero-btn-secondary">
              {currentSlide.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>

      <div className="hero-controls">
        <div className="hero-dots" role="tablist" aria-label="Choose a featured destination slide">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`Slide ${idx + 1}: ${slide.title}`}
              className={`hero-dot${idx === active ? ' is-active' : ''}`}
              onClick={() => goTo(idx)}
            />
          ))}
        </div>

        <div className="hero-arrows">
          <span className="hero-counter" aria-live="polite">
            {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="hero-arrow-btn"
            onClick={() => goTo(active - 1)}
            aria-label="Previous slide"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            type="button"
            className="hero-arrow-btn"
            onClick={() => goTo(active + 1)}
            aria-label="Next slide"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
