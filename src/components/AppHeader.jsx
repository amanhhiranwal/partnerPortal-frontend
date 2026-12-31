import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import Icon from './Icon'
import { NAV, PRODUCTS_MENU } from '../data/nav'
import { useAuth } from '../auth/context'
import { api } from '../api/client'
import './AppHeader.css'

const SECONDARY_MENUS = {
  pricing: [
    {
      title: 'Pricing & schemes',
      icon: 'pricetags',
      links: [
        { label: 'Partner price list', to: '/app/pricing' },
        { label: 'Active offers & margins', to: '/app/pricing' },
        { label: 'Request quote', to: '/app/orders' },
      ],
    },
    {
      title: 'Quick actions',
      icon: 'shopping-cart',
      links: [
        { label: 'Browse products', to: '/app/products' },
        { label: 'View order history', to: '/app/orders' },
      ],
    },
  ],
  marketing: [
    {
      title: 'Sales enablement',
      icon: 'trending-up',
      links: [
        { label: 'Product brochures', to: '/app/specs' },
        { label: 'Synergy news', to: '/app/news' },
        { label: 'Partner blogs', to: '/app/blogs' },
      ],
    },
  ],
  resources: [
    {
      title: 'Technical resources',
      icon: 'book-open',
      links: [
        { label: 'Product specifications (PDF)', to: '/app/specs' },
        { label: 'All products', to: '/app/products' },
        { label: 'New arrivals', to: '/app/products?filter=new' },
      ],
    },
  ],
}

const PRODUCT_CATEGORY_LINKS = new Set([
  'Interactive Flat Panels',
  'LED Video Walls',
  'EV Charging',
  'UPS & Backup Power',
  'Solar & Renewables',
])

function productMenuHref(label) {
  if (label === 'Battery & Energy Storage') return '/app/products?category=Battery%20%26%20Storage'
  if (PRODUCT_CATEGORY_LINKS.has(label)) return `/app/products?category=${encodeURIComponent(label)}`
  if (label === 'New arrivals') return '/app/products?filter=new'
  if (label === 'Product specifications (PDF)') return '/app/specs'
  if (label === 'Partner price list') return '/app/pricing'
  return '/app/products'
}

function initials(user) {
  if (!user) return ''
  return `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase()
}

export default function AppHeader() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(null)
  const [popover, setPopover] = useState(null) // 'search' | 'help' | 'notifications' | 'profile'
  const [searchQuery, setSearchQuery] = useState('')
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const ref = useRef(null)
  const closeTimerRef = useRef(null)
  const isProductsRoute = pathname.startsWith('/app/products')

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    cancelClose()
    closeTimerRef.current = setTimeout(() => setOpen(null), 140)
  }

  const openMenu = (menu) => {
    cancelClose()
    setPopover(null)
    setOpen(menu)
  }

  useEffect(() => () => cancelClose(), [])

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(null)
        setPopover(null)
      }
    }
    const esc = (e) => {
      if (e.key === 'Escape') {
        setOpen(null)
        setPopover(null)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [])

  useEffect(() => {
    let active = true
    api
      .notifications()
      .then((res) => {
        if (!active || !res) return
        setNotifications(res.items || [])
        setUnreadCount(res.unread_count || 0)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [pathname])

  function togglePopover(name) {
    setOpen(null)
    setPopover((prev) => (prev === name ? null : name))
  }

  function handleSearch(e) {
    e.preventDefault()
    const q = searchQuery.trim()
    setPopover(null)
    navigate(q ? `/app/products?q=${encodeURIComponent(q)}` : '/app/products')
  }

  async function markRead(id) {
    try {
      await api.markNotificationRead(id)
      setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    } catch {
      // Ignore transient errors.
    }
  }

  async function markAllRead() {
    try {
      await api.markAllNotificationsRead()
      setNotifications((list) => list.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch {
      // Ignore transient errors.
    }
  }

  return (
    <header className="app-header" ref={ref}>
      <div className="app-header__bar">
        <div className="app-header__left">
          <Logo to="/app" />
          <span className="public-header__divider" />
          <Link to="/app" className="app-header__label">
            Partner Portal
          </Link>
          <nav className="app-nav" aria-label="Primary" onMouseLeave={scheduleClose}>
            {NAV.map((item) =>
              item.menu ? (
                <button
                  key={item.label}
                  type="button"
                  className={`app-nav__item${open === item.menu ? ' is-open' : ''}${item.menu === 'products' && isProductsRoute ? ' active' : ''}`}
                  aria-expanded={open === item.menu}
                  onMouseEnter={() => openMenu(item.menu)}
                  onClick={() => {
                    cancelClose()
                    setPopover(null)
                    setOpen(open === item.menu ? null : item.menu)
                  }}
                >
                  {item.label}
                  <Icon name="arrow-ios-downward" size={14} />
                </button>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className="app-nav__item"
                  onMouseEnter={() => openMenu(null)}
                  onClick={() => (cancelClose(), setOpen(null), setPopover(null))}
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>
        </div>

        <div className="app-header__right">
          <div className="header-pop-wrap">
            <button type="button" className="icon-btn" aria-label="Search" aria-expanded={popover === 'search'} onClick={() => togglePopover('search')}>
              <Icon name="search" size={18} />
            </button>
            {popover === 'search' && (
              <div className="header-popover header-popover--search" role="dialog" aria-label="Search products">
                <form className="header-popover__form" onSubmit={handleSearch}>
                  <input
                    type="search"
                    placeholder="Search products or SKU…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" className="btn btn--primary btn--sm">
                    Go
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="header-pop-wrap">
            <button type="button" className="icon-btn" aria-label="Help" aria-expanded={popover === 'help'} onClick={() => togglePopover('help')}>
              <Icon name="question-mark-circle" size={18} />
            </button>
            {popover === 'help' && (
              <div className="header-popover header-popover__help" role="dialog" aria-label="Partner support">
                <div className="header-popover__head">
                  <strong>Partner support</strong>
                </div>
                <p>Need help with an order, pricing, or product specs? Reach out to your assigned Synergy AVP directly or email support@synergyglobal.in.</p>
                <Link to="/app/orders" className="arrow-link" onClick={() => setPopover(null)}>
                  View your orders <Icon name="arrow-forward" size={14} />
                </Link>
              </div>
            )}
          </div>

          <div className="header-pop-wrap">
            <button
              type="button"
              className="icon-btn header-bell"
              aria-label="Notifications"
              aria-expanded={popover === 'notifications'}
              onClick={() => togglePopover('notifications')}
            >
              <Icon name="bell" size={18} />
              {unreadCount > 0 && <span className="header-bell__dot" aria-hidden="true" />}
            </button>
            {popover === 'notifications' && (
              <div className="header-popover" role="dialog" aria-label="Notifications">
                <div className="header-popover__head">
                  <strong>Notifications ({unreadCount})</strong>
                  {unreadCount > 0 && (
                    <button type="button" onClick={markAllRead}>
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="header-popover__empty">You&apos;re all caught up.</p>
                ) : (
                  <div className="header-popover__list">
                    {notifications.slice(0, 6).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        className={`header-popover__item${n.read ? '' : ' is-unread'}`}
                        onClick={() => !n.read && markRead(n.id)}
                      >
                        <strong>{n.title}</strong>
                        <span>{n.body}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="profile">
            <button type="button" className="avatar" aria-label="Account menu" onClick={() => togglePopover('profile')}>
              {initials(user)}
            </button>
            {popover === 'profile' && (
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
        <div className="mega" role="region" aria-label="Products menu" onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
          <div className="mega__inner">
            {PRODUCTS_MENU.map((col) => (
              <div key={col.title} className="mega__col">
                <h3>
                  <Icon name={col.icon} size={16} /> {col.title}
                </h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l}>
                      <Link to={productMenuHref(l)} onClick={() => setOpen(null)}>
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

      {open && SECONDARY_MENUS[open] && (
        <div className="mega" role="region" aria-label={`${open} menu`} onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
          <div className="mega__inner">
            {SECONDARY_MENUS[open].map((col) => (
              <div key={col.title} className="mega__col">
                <h3>
                  <Icon name={col.icon} size={16} /> {col.title}
                </h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} onClick={() => setOpen(null)}>
                        {l.label}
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
