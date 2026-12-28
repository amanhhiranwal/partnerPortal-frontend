import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Button from '../components/Button'
import { api } from '../api/client'

const QUICK_ACTIONS = [
  { label: 'Get started with Synergy', icon: 'award', to: '/app/getting-started', primary: true },
  { label: 'Place an order', icon: 'shopping-cart', to: '/app/orders' },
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

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!data?.news?.length) return undefined
    const t = setInterval(() => setSlide((s) => (s + 1) % data.news.length), 6000)
    return () => clearInterval(t)
  }, [data])

  if (error) return <div className="container"><p className="form-error">{error}</p></div>
  if (!data) return <div className="container"><p className="muted">Loading…</p></div>

  const news = data.news[slide]

  return (
    <div className="container dashboard">
      <div className="dashboard__top">
        <section>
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
            <span className="badge badge--orange">{data.notifications.filter((n) => !n.read).length} new</span>
          </header>
          <ul>
            {data.notifications.map((n) => (
              <li key={n.id}>
                <Icon name="info" size={16} />
                <div>
                  <strong>{n.title}</strong>
                  <p>{n.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/app/notifications" className="text-link">
            View all notifications
          </Link>
        </aside>
      </div>

      <section>
        <SectionHead title="Synergy News" linkLabel="Go to all news" to="/app/news" />
        <div className={`banner banner--${news.theme}`} style={news.image ? { backgroundImage: `linear-gradient(90deg, rgba(38,52,79,.92) 0%, rgba(38,52,79,.55) 45%, rgba(38,52,79,0) 75%), url(${news.image})` } : undefined}>
          <p className="banner__eyebrow">{news.eyebrow}</p>
          <h3>{news.title}</h3>
          <p className="banner__body">{news.body}</p>
          <Button variant="white" to={news.cta_to}>
            {news.cta}
          </Button>
          <div className="banner__dots" role="tablist" aria-label="News slides">
            {data.news.map((_, i) => (
              <button key={i} type="button" className={i === slide ? 'is-active' : ''} aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)} />
            ))}
          </div>
        </div>
      </section>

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

      <section>
        <SectionHead title="Blogs & insights" linkLabel="Read all blogs" to="/app/blogs" />
        <div className="blog-grid">
          {data.blogs.map((b) => (
            <article key={b.id} className="card blog-card">
              <div className="blog-card__media">
                <span className="tag">{b.category}</span>
              </div>
              <div className="blog-card__body">
                <p className="blog-card__meta">
                  {b.published} · {b.read_minutes} min read
                </p>
                <h3>{b.title}</h3>
                <p>{b.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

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
                      <Icon name="file" size={18} />
                    </span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>
                        {group.company} · PDF · {s.size_mb} MB
                      </p>
                    </div>
                    <button type="button" className="download-link" onClick={() => api.downloadSpecSheet(s.id, s.title).catch((e) => alert(e.message))}>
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
