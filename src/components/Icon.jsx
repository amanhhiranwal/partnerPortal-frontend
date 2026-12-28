import iconData from './iconData'

/** Eva Icons (outline). `name` is the icon name without the "-outline" suffix. */
export default function Icon({ name, size = 20, className = '', ...rest }) {
  const markup = iconData[name]
  if (!markup) return null
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: markup }}
      {...rest}
    />
  )
}
