import Logo from './Logo'
import Icon from './Icon'

/** Header shown on pre-login pages (welcome, sign-in, registration). */
export default function PublicHeader() {
  return (
    <header className="public-header">
      <div className="public-header__inner">
        <div className="public-header__brand">
          <Logo />
          <span className="public-header__divider" />
          <span className="public-header__label">Partner Portal</span>
        </div>
        <div className="public-header__actions">
          <button type="button" className="link-btn">
            <Icon name="globe-2" size={16} /> English (IN)
          </button>
          <button type="button" className="link-btn">
            <Icon name="question-mark-circle" size={16} /> Get support
          </button>
        </div>
      </div>
    </header>
  )
}
