import { Link } from 'react-router-dom'

/**
 * Synergy Global wordmark — uses the exact exported Figma PNG for dark-on-light
 * headers, and keeps the white SVG wordmark for dark backgrounds (`light={true}`).
 */
export default function Logo({ to = '/', light = false, size = 'md' }) {
  const height = size === 'lg' ? 36 : 28
  if (!light) {
    return (
      <Link to={to} className="logo" aria-label="Synergy Global home">
        <img
          src="/images/logo-dark.png"
          alt="Synergy Global"
          style={{ height: `${height}px`, width: 'auto', display: 'block' }}
        />
      </Link>
    )
  }
  return (
    <Link to={to} className="logo" aria-label="Synergy Global home">
      <svg height={size === 'lg' ? 36 : 30} viewBox="0 0 110 36" role="img" aria-label="Synergy Global">
        <text
          x="0"
          y="24"
          fontFamily="Montserrat Variable, Montserrat, Inter, sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="27"
          letterSpacing="-1.5"
          fill="#ffffff"
        >
          Synergy
        </text>
        <circle cx="103" cy="22.5" r="2.2" fill="var(--orange)" />
        <text x="78" y="33" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="6" fill="var(--orange)" letterSpacing="0.6">
          GLOBAL
        </text>
      </svg>
    </Link>
  )
}
