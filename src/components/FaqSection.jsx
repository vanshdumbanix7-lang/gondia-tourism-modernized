import { useState } from 'react'
import { GONDIA_FAQS } from '../data/gondiaFaq.js'
import '../styles/faq.css'

/**
 * Semantic, accessible FAQ block designed for Answer Engine Optimization (AEO)
 * and Generative Engine Optimization (GEO), pairing clear direct answers
 * with expandable accordion rows.
 */
export default function FaqSection({
  eyebrow = 'TRAVELLER ANSWERS',
  title = 'Frequently Asked Questions About Gondia',
  subtitle = 'Quick, factual answers to help you plan waterfalls, wildlife safaris, stays and travel in Gondia, Maharashtra.',
  faqs = GONDIA_FAQS,
}) {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="gt-faq" aria-labelledby="gt-faq-heading">
      <div className="gt-faq-inner">
        <div className="gt-faq-header">
          <span className="gt-faq-eyebrow">{eyebrow}</span>
          <h2 id="gt-faq-heading">{title}</h2>
          <p>{subtitle}</p>
        </div>

        <div className="gt-faq-list">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx
            return (
              <article className={`gt-faq-item${isOpen ? ' is-open' : ''}`} key={item.question}>
                <h3>
                  <button
                    type="button"
                    className="gt-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  >
                    <span>{item.question}</span>
                    <span className="gt-faq-icon" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                </h3>
                <div className="gt-faq-panel" hidden={!isOpen}>
                  <p>{item.answer}</p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
