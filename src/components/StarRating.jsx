import { useId } from 'react'

// Small presentational star row. `value` can be fractional (e.g. 4.3) for
// read-only display; pass `interactive` + `onChange` for a clickable input.
export default function StarRating({ value = 0, interactive = false, onChange, size = 18 }) {
  const stars = [1, 2, 3, 4, 5]
  // Every StarRating on the page needs its own gradient ids — without this,
  // duplicate SVG <defs id="..."> across multiple star rows on one page
  // (e.g. a review list) makes the browser resolve every fill to whichever
  // definition rendered first, so every row visually shows the same rating.
  const uid = useId().replace(/:/g, '')

  return (
    <span className={`gt-stars${interactive ? ' is-interactive' : ''}`} role={interactive ? 'radiogroup' : undefined} aria-label={`${value} out of 5 stars`}>
      {stars.map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)))
        return (
          <span
            key={n}
            className="gt-star"
            style={{ width: size, height: size }}
            onClick={interactive ? () => onChange?.(n) : undefined}
            role={interactive ? 'radio' : undefined}
            aria-checked={interactive ? value === n : undefined}
            tabIndex={interactive ? 0 : undefined}
            onKeyDown={
              interactive
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onChange?.(n)
                    }
                  }
                : undefined
            }
          >
            <svg viewBox="0 0 24 24" width={size} height={size}>
              <defs>
                <linearGradient id={`gt-star-fill-${uid}-${n}`}>
                  <stop offset={`${fill * 100}%`} stopColor="var(--gold)" />
                  <stop offset={`${fill * 100}%`} stopColor="transparent" />
                </linearGradient>
              </defs>
              <path
                d="M12 2.5l2.9 6.2 6.6.7-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.7z"
                fill={`url(#gt-star-fill-${uid}-${n})`}
                stroke="var(--gold)"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )
      })}
    </span>
  )
}
