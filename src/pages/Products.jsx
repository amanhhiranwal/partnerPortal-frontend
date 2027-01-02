import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import OrderDrawer from '../components/OrderDrawer'
import { api } from '../api/client'
import { cartTotals, getCartLines, getProductQty, readCart, setCartLineQty, setCartQty, writeCart } from '../data/orderCart'

const CATEGORIES = [
  'All products',
  'Interactive Flat Panels',
  'LED Video Walls',
  'EV Charging',
  'UPS & Backup Power',
  'Battery & Storage',
  'Solar & Renewables',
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

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const paramCat = searchParams.get('category')
  const onlyNew = searchParams.get('filter') === 'new'
  const queryText = (searchParams.get('q') || '').trim().toLowerCase()
  const selectedCategory = paramCat && CATEGORIES.includes(paramCat) ? paramCat : 'All products'
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cart, setCart] = useState(readCart)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    let active = true
    api
      .products()
      .then((rows) => {
        if (!active) return
        setProducts(Array.isArray(rows) ? rows : [])
      })
      .catch((e) => {
        if (!active) return
        setError(e.message || 'Could not load products')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function selectCategory(cat) {
    if (cat === 'All products') {
      setSearchParams({}, { replace: true })
    } else {
      setSearchParams({ category: cat }, { replace: true })
    }
  }

  function updateQty(slug, nextQty) {
    setCart((prev) => setCartQty(prev, slug, nextQty))
  }

  function updateLineQty(lineKey, nextQty) {
    setCart((prev) => setCartLineQty(prev, lineKey, nextQty))
  }

  function clearCart() {
    writeCart({})
    setCart({})
  }

  const drawerItems = useMemo(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]))
    return getCartLines(cart)
      .filter((l) => bySlug.has(l.slug))
      .map((l) => ({ ...l, product: bySlug.get(l.slug) }))
  }, [cart, products])

  const categoryCounts = useMemo(() => {
    const counts = { 'All products': products.length }
    for (const c of CATEGORIES.slice(1)) {
      counts[c] = products.filter((p) => {
        if (c === 'Battery & Storage' && p.category === 'Battery & Energy Storage') return true
        return p.category === c
      }).length
    }
    return counts
  }, [products])

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (onlyNew && !p.is_new) return false
      if (selectedCategory !== 'All products') {
        const matchCat = selectedCategory === 'Battery & Storage'
          ? p.category === 'Battery & Storage' || p.category === 'Battery & Energy Storage'
          : p.category === selectedCategory
        if (!matchCat) return false
      }
      if (queryText) {
        const hay = `${p.name} ${p.company} ${p.category} ${p.tagline} ${p.sku || ''}`.toLowerCase()
        if (!hay.includes(queryText)) return false
      }
      return true
    })
  }, [products, selectedCategory, onlyNew, queryText])

  const { productCount, unitCount } = useMemo(() => cartTotals(cart), [cart])

  return (
    <div className="container products-page">
      {/* Breadcrumb */}
      <nav className="products-breadcrumb" aria-label="Breadcrumb">
        <Link to="/app">Home</Link>
        <Icon name="arrow-ios-forward" size={14} className="products-breadcrumb__sep" />
        <span>Products</span>
      </nav>

      {/* Page Header + Order Summary Pill */}
      <header className="products-header">
        <div className="products-header__title">
          <h1>Products</h1>
          <p>Browse the Synergy Global and Synergy Power range. Add products to your order and send it to your AVP.</p>
        </div>

        <div className="order-summary-pill">
          <span className="order-summary-pill__icon" aria-hidden="true">
            <Icon name="shopping-cart" size={18} />
          </span>
          <div className="order-summary-pill__copy">
            <strong>
              {productCount} {productCount === 1 ? 'product' : 'products'} · {unitCount} {unitCount === 1 ? 'unit' : 'units'}
            </strong>
            <span>Sending to your assigned AVP</span>
          </div>
          <button type="button" className="order-summary-pill__cta" onClick={() => setDrawerOpen(true)}>
            Review order
          </button>
        </div>
      </header>

      {/* Catalogue Split: Left Category Radio Sidebar + Right 3-Column Product Grid */}
      <div className="products-catalogue">
        <aside className="products-sidebar" aria-label="Filter products by category">
          <h2 className="products-sidebar__title">Category</h2>
          <div className="products-filter-card" role="radiogroup" aria-label="Category">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`products-filter-item${active ? ' is-active' : ''}`}
                  onClick={() => selectCategory(cat)}
                >
                  <span className="products-filter-item__radio" aria-hidden="true" />
                  <span className="products-filter-item__label">{cat}</span>
                  <span className="products-filter-item__count">{categoryCounts[cat] ?? 0}</span>
                </button>
              )
            })}
          </div>
        </aside>

        <section className="products-results" aria-label="Product catalogue">
          <div className="products-toolbar">
            Showing <strong>{filtered.length}</strong> {filtered.length === 1 ? 'product' : 'products'}
            {onlyNew && (
              <>
                {' '}· New arrivals{' '}
                <button type="button" className="btn--link" onClick={() => setSearchParams({}, { replace: true })}>
                  Clear
                </button>
              </>
            )}
            {queryText && (
              <>
                {' '}for &ldquo;{searchParams.get('q')}&rdquo;{' '}
                <button type="button" className="btn--link" onClick={() => setSearchParams({}, { replace: true })}>
                  Clear
                </button>
              </>
            )}
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          {loading && !error && <p className="muted">Loading products…</p>}

          {!loading && !error && filtered.length === 0 && (
            <div className="card products-empty">
              <p>No products found in this category.</p>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => selectCategory('All products')}>
                Show all products
              </button>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="products-grid">
              {filtered.map((p) => {
                const qty = getProductQty(cart, p.slug)
                const inOrder = qty > 0
                const sku = p.sku || ''
                return (
                  <article key={p.id} className={`catalog-card${inOrder ? ' is-in-order' : ''}`}>
                    <Link to={`/app/products/${p.slug}`} className="catalog-card__media">
                      {p.is_new && <span className="catalog-card__new">NEW</span>}
                      {inOrder && (
                        <span className="catalog-card__in-order">
                          <Icon name="checkmark" size={12} /> In order
                        </span>
                      )}
                      <ProductImage src={p.image} alt={p.name} />
                    </Link>

                    <div className="catalog-card__body">
                      <p className="catalog-card__brand">{p.company}</p>
                      <h3 className="catalog-card__title">
                        <Link to={`/app/products/${p.slug}`}>{p.name}</Link>
                      </h3>
                      <p className="catalog-card__tagline">{p.tagline}</p>
                      {sku && <span className="catalog-card__sku">SKU {sku}</span>}

                      <div className="catalog-card__control">
                        {inOrder ? (
                          <div className="qty-stepper" role="group" aria-label={`Quantity for ${p.name}`}>
                            <button
                              type="button"
                              className="qty-stepper__btn"
                              aria-label="Decrease quantity"
                              onClick={() => updateQty(p.slug, qty - 1)}
                            >
                              <span aria-hidden="true">−</span>
                            </button>
                            <span className="qty-stepper__value" aria-live="polite">
                              {qty}
                            </span>
                            <button
                              type="button"
                              className="qty-stepper__btn"
                              aria-label="Increase quantity"
                              onClick={() => updateQty(p.slug, qty + 1)}
                            >
                              <span aria-hidden="true">+</span>
                            </button>
                          </div>
                        ) : (
                          <button type="button" className="catalog-card__add" onClick={() => updateQty(p.slug, 1)}>
                            Add to order
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>

      <OrderDrawer
        open={drawerOpen}
        items={drawerItems}
        onUpdateQty={updateLineQty}
        onClearCart={clearCart}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  )
}
