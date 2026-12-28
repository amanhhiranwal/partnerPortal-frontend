import { Link } from 'react-router-dom'

/**
 * Synergy wordmark. Placeholder SVG text until the original logo asset is exported
 * from Figma into /public/images/logo.svg — then swap the <svg> for an <img>.
 */
export default function Logo({ to = '/', light = false, size = 'md' }) {
  const color = light ? '#ffffff' : 'var(--navy)'
  const height = size === 'lg' ? 36 : 30
  return (
    <Link to={to} className="logo" aria-label="Synergy Global home">
      <svg height={height} viewBox="0 0 110 36" role="img" aria-label="Synergy Global">
        <text
          x="0"
          y="24"
          fontFamily="Montserrat Variable, Montserrat, Inter, sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="27"
          letterSpacing="-1.5"
          fill={color}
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
