import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { api } from '../api/client'

const QUICK_ACTIONS = [
  { label: 'Get started with Synergy', icon: 'award', to: '/app/getting-started', primary: true },
  { label: 'Place an order', icon: 'shopping-cart', to: '/app/products' },
  { label: 'Download price list', icon: 'download', to: '/app/pricing' },
  { label: 'Browse spec sheets', icon: 'file-text', to: '/app/specs' },
]

function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className="img-fallback" role="img" aria-label={alt}>
        <Icon name="monitor" size={40} />
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}

function SectionHead({ title, linkLabel, to }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {linkLabel && (
        <Link to={to} className="arrow-link">
          {linkLabel} <Icon name="arrow-forward" size={14} />
        </Link>
      )}
    </div>
  )
}

function normalizeNewsSlides(rawNews = []) {
  return rawNews.map((item) => {
    const theme = item.theme === 'light' || item.theme === 'dark' ? item.theme : 'dark'
    return {
      ...item,
      theme,
      image: item.image || (theme === 'light' ? '/images/news/knowledge-progress.png' : '/images/news/skyline.png'),
      ctaVariant: theme === 'light' ? 'primary' : 'white',
    }
  })
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setError(e.message))
  }, [])

  const newsSlides = useMemo(() => normalizeNewsSlides(data?.news), [data])

  useEffect(() => {
    if (paused || newsSlides.length < 2) return undefined
    const t = setInterval(() => setSlide((s) => (s + 1) % newsSlides.length), 3500)
    return () => clearInterval(t)
  }, [paused, newsSlides.length])

  if (error) return <div className="container"><p className="form-error">{error}</p></div>
  if (!data) return <div className="container"><p className="muted">Loading…</p></div>

  const unreadCount = data.notifications.filter((n) => !n.read).length
  const activeSlide = newsSlides.length ? slide % newsSlides.length : 0

  return (
    <div className="container dashboard">
      {/* Top Row: Quick Actions (~68%) + Notifications (~32%) */}
      <div className="dashboard__top">
        <section className="dashboard__actions-col">
          <h2 className="dashboard__title">What would you like to do today?</h2>
          <div className="quick-grid">
            {QUICK_ACTIONS.map((q) => (
              <Link key={q.label} to={q.to} className={`quick card${q.primary ? ' quick--primary' : ''}`}>
                <span className="quick__icon">
                  <Icon name={q.icon} size={20} />
                </span>
                <span className="quick__label">
                  {q.label}
                  <Icon name="arrow-forward" size={18} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <aside className="card notifications">
          <header>
            <h2>Notifications</h2>
            <span className="badge badge--orange">{unreadCount} new</span>
          </header>
          <ul>
            {data.notifications.map((n) => (
              <li key={n.id}>
                <Icon name="info" size={18} />
                <div>
                  <strong>{n.title}</strong>
                  <p>{n.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/app/notifications" className="notifications__all">
            View all notifications
          </Link>
        </aside>
      </div>

      {/* Synergy News Auto-Sliding Banner (matches Figma Banner slider) */}
      {newsSlides.length > 0 && (
        <section className="news-section">
          <SectionHead title="Synergy News" linkLabel="Go to all news" to="/app/news" />
          <div
            className="news-slider"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div
              className="news-slider__track"
              style={{ transform: `translateX(-${activeSlide * 100}%)` }}
            >
              {newsSlides.map((item) => (
                <article key={item.id} className={`banner banner--${item.theme}`}>
                  <img
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    className={`banner__art banner__art--${item.theme}`}
                  />
                  <div className="banner__content">
                    <p className="banner__eyebrow">{item.eyebrow}</p>
                    <h3>{item.title}</h3>
                    <p className="banner__body">{item.body}</p>
                    <Link
                      to={item.cta_to}
                      className={`banner__cta banner__cta--${item.theme}`}
                    >
                      {item.cta}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New arrivals (4-column grid) */}
      <section>
        <SectionHead title="New arrivals" linkLabel="View all products" to="/app/products" />
        <div className="product-grid">
          {data.new_arrivals.map((p) => (
            <article key={p.id} className="card product-card">
              <div className="product-card__media">
                <span className="badge badge--orange product-card__new">NEW</span>
                <ProductImage src={p.image} alt={p.name} />
              </div>
              <div className="product-card__body">
                <p className="product-card__brand">{p.company}</p>
                <h3>{p.name}</h3>
                <p className="product-card__meta">{p.tagline}</p>
                <Link to={`/app/products/${p.slug}`} className="arrow-link">
                  View details <Icon name="arrow-forward" size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Product specifications (PDF) (2-column cards) */}
      <section>
        <SectionHead title="Product specifications (PDF)" linkLabel="Browse all spec sheets" to="/app/specs" />
        <div className="spec-grid">
          {data.spec_sheets.map((group) => (
            <div key={group.company} className="card spec-card">
              <h3>{group.company}</h3>
              <ul>
                {group.items.map((s) => (
                  <li key={s.id}>
                    <span className="spec-card__icon">
                      <Icon name="file-text" size={18} />
                    </span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>
                        {group.company} · PDF · {s.size_mb} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      className="download-link"
                      onClick={() => api.downloadSpecSheet(s.id, s.title).catch((e) => alert(e.message))}
                    >
                      <Icon name="download" size={14} /> Download
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
