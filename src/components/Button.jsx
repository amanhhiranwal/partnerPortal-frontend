import { Link } from 'react-router-dom'

/**
 * variant: primary (navy) | secondary (light gray) | blue | ghost | link
 * Renders a <Link> when `to` is given, otherwise a <button>.
 */
export default function Button({ variant = 'primary', size = 'md', block = false, to, className = '', children, ...rest }) {
  const cls = `btn btn--${variant} btn--${size}${block ? ' btn--block' : ''} ${className}`
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}
