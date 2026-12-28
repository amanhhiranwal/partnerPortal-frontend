import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Logo from './Logo'
import Icon from './Icon'
import { NAV, PRODUCTS_MENU } from '../data/nav'
import { useAuth } from '../auth/context'

function initials(user) {
  if (!user) return ''
  return `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase()
}

export default function AppHeader() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(null)
        setProfileOpen(false)
      }
    }
    const esc = (e) => e.key === 'Escape' && (setOpen(null), setProfileOpen(false))
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [])

  return (
    <header className="app-header" ref={ref}>
      <div className="app-header__bar">
        <div className="app-header__left">
          <Logo to="/app" />
          <span className="public-header__divider" />
          <Link to="/app" className="app-header__label">
            Partner Portal
          </Link>
          <nav className="app-nav" aria-label="Primary">
            {NAV.map((item) =>
              item.menu ? (
                <button
                  key={item.label}
                  type="button"
                  className={`app-nav__item${open === item.menu ? ' is-open' : ''}`}
                  aria-expanded={open === item.menu}
                  onClick={() => setOpen(open === item.menu ? null : item.menu)}
                >
                  {item.label}
                  <Icon name="arrow-ios-downward" size={14} />
                </button>
              ) : (
                <NavLink key={item.label} to={item.to} className="app-nav__item" onClick={() => setOpen(null)}>
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>
        </div>
        <div className="app-header__right">
          <button type="button" className="icon-btn" aria-label="Search">
            <Icon name="search" size={18} />
          </button>
          <button type="button" className="icon-btn" aria-label="Help">
            <Icon name="question-mark-circle" size={18} />
          </button>
          <button type="button" className="icon-btn" aria-label="Notifications">
            <Icon name="bell" size={18} />
          </button>
          <div className="profile">
            <button type="button" className="avatar" aria-label="Account menu" onClick={() => setProfileOpen((v) => !v)}>
              {initials(user)}
            </button>
            {profileOpen && (
              <div className="profile__menu" role="menu">
                <p>
                  <strong>
                    {user?.first_name} {user?.last_name}
                  </strong>
                  <span>{user?.email}</span>
                </p>
                <button type="button" onClick={logout} role="menuitem">
                  <Icon name="log-out" size={16} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {open === 'products' && (
        <div className="mega" role="region" aria-label="Products menu">
          <div className="mega__inner">
            {PRODUCTS_MENU.map((col) => (
              <div key={col.title} className="mega__col">
                <h3>
                  <Icon name={col.icon} size={16} /> {col.title}
                </h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l}>
                      <Link to="/app/products" onClick={() => setOpen(null)}>
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
