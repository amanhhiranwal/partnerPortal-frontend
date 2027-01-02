import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import OrderDrawer from '../components/OrderDrawer'
import { api } from '../api/client'
import { addCartLine, getCartLines, readCart, setCartLineQty, writeCart } from '../data/orderCart'
import { ADDON_SERVICES, WARRANTY_OPTIONS, getProductDetail } from '../data/productSpecs'
import './ProductDetail.css'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [specGroups, setSpecGroups] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const detail = useMemo(() => getProductDetail(slug), [slug])
  const [config, setConfig] = useState(() => getProductDetail(slug).configs[0])
  const [warranty, setWarranty] = useState(WARRANTY_OPTIONS[0])
  const [addons, setAddons] = useState([])
  const [qty, setQty] = useState(1)
  const [cart, setCart] = useState(readCart)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([
      api.product(slug),
      api.products().catch(() => []),
      api.specSheets().catch(() => []),
    ])
      .then(([prod, list, specs]) => {
        if (!active) return
        setProduct(prod)
        setAllProducts(Array.isArray(list) ? list : [])
        setSpecGroups(Array.isArray(specs) ? specs : [])
        setConfig(getProductDetail(slug).configs[0])
      })
      .catch((e) => {
        if (!active) return
        setError(e.message || 'Product not found')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  function toggleAddon(id) {
    setAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function updateCartLineQty(lineKey, nextQty) {
    setCart((prev) => setCartLineQty(prev, lineKey, nextQty))
  }

  function clearCart() {
    writeCart({})
    setCart({})
  }

  function handleAddToOrder() {
    if (!product) return
    const selectedAddonTitles = ADDON_SERVICES.filter((a) => addons.includes(a.id)).map((a) => a.title)
    setCart((prev) =>
      addCartLine(prev, {
        slug: product.slug,
        quantity: qty,
        configuration: config,
        warranty,
        addons: selectedAddonTitles,
      }),
    )
    setDrawerOpen(true)
  }

  const drawerItems = useMemo(() => {
    const bySlug = new Map(allProducts.map((p) => [p.slug, p]))
    if (product && !bySlug.has(product.slug)) bySlug.set(product.slug, product)
    return getCartLines(cart)
      .filter((l) => bySlug.has(l.slug))
      .map((l) => ({ ...l, product: bySlug.get(l.slug) }))
  }, [cart, allProducts, product])

  const companySheet = useMemo(() => {
    if (!product) return null
    const grp = specGroups.find((g) => g.company === product.company)
    return grp?.items?.[0] || specGroups[0]?.items?.[0] || null
  }, [specGroups, product])

  if (loading) {
    return (
      <div className="container product-detail">
        <p className="muted">Loading product…</p>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container product-detail">
        <p className="form-error" role="alert">
          {error || 'Product not found'}
        </p>
        <div>
          <Link to="/app/products" className="btn btn--secondary btn--sm">
            Back to products
          </Link>
        </div>
      </div>
    )
  }

  const addonLabel = addons.length
    ? ADDON_SERVICES.filter((a) => addons.includes(a.id)).map((a) => a.title).join(', ')
    : 'None'

  return (
    <div className="container product-detail">
      <nav className="products-breadcrumb" aria-label="Breadcrumb">
        <Link to="/app">Home</Link>
        <Icon name="arrow-ios-forward" size={14} className="products-breadcrumb__sep" />
        <Link to="/app/products">Products</Link>
        <Icon name="arrow-ios-forward" size={14} className="products-breadcrumb__sep" />
        <Link to={`/app/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <Icon name="arrow-ios-forward" size={14} className="products-breadcrumb__sep" />
        <span>{product.name}</span>
      </nav>

      <div className="product-detail__grid">
        <div className="product-detail__left">
          <div className="product-detail__hero">
            {product.image ? (
              <img src={product.image} alt={product.name} />
            ) : (
              <Icon name="monitor" size={64} />
            )}
          </div>

          <section className="product-detail__section">
            <h2>Key features</h2>
            <ul className="product-detail__features">
              {detail.features.map((f) => (
                <li key={f}>
                  <span className="product-detail__check" aria-hidden="true">
                    <Icon name="checkmark" size={13} />
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="product-detail__section">
            <h2>Technical specifications</h2>
            <div className="product-detail__card">
              <dl className="product-detail__specs" style={{ margin: 0 }}>
                {detail.specs.map(([label, value]) => (
                  <div className="product-detail__spec-row" key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="product-detail__section">
            <h2>Documents</h2>
            <div className="product-detail__card">
              <ul className="product-detail__docs">
                {detail.docs.map((doc) => (
                  <li key={doc.title}>
                    <span className="spec-card__icon" aria-hidden="true">
                      <Icon name="file-text" size={18} />
                    </span>
                    <div>
                      <strong>{doc.title}</strong>
                      <span>
                        {product.company} · PDF · {doc.size}
                      </span>
                    </div>
                    {companySheet ? (
                      <button
                        type="button"
                        className="download-link"
                        onClick={() => api.downloadSpecSheet(companySheet.id, `${product.slug}-${doc.title}`).catch((e) => alert(e.message))}
                      >
                        <Icon name="download" size={14} /> Download
                      </button>
                    ) : (
                      <span className="muted" style={{ fontSize: 12 }}>
                        PDF
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <aside className="product-detail__right">
          <div className="product-detail__head">
            <p className="product-detail__brand">{product.company}</p>
            <h1>{product.name}</h1>
            <p className="product-detail__tagline">{product.tagline}</p>
            {product.sku && <span className="catalog-card__sku">SKU {product.sku}</span>}
          </div>

          <section className="product-detail__card product-detail__config">
            <div className="product-detail__config-head">
              <h2>Configure your product</h2>
              <p>Choose the options you need. Your AVP confirms the final specification.</p>
            </div>

            <div className="product-detail__group">
              <span className="product-detail__label">1. Configuration</span>
              <div className="product-detail__radios" role="radiogroup" aria-label="Configuration">
                {detail.configs.map((c) => {
                  const selected = config === c
                  return (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`product-detail__radio-card${selected ? ' is-selected' : ''}`}
                      onClick={() => setConfig(c)}
                    >
                      <span>{c}</span>
                      <span className="product-detail__radio-dot" aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="product-detail__group">
              <span className="product-detail__label">2. Warranty</span>
              <div className="product-detail__warranties" role="radiogroup" aria-label="Warranty">
                {WARRANTY_OPTIONS.map((w) => {
                  const selected = warranty === w
                  return (
                    <button
                      key={w}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`product-detail__radio-card${selected ? ' is-selected' : ''}`}
                      onClick={() => setWarranty(w)}
                    >
                      <span>{w}</span>
                      <span className="product-detail__radio-dot" aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="product-detail__group">
              <span className="product-detail__label">3. Add-on services (optional)</span>
              <div className="product-detail__addons">
                {ADDON_SERVICES.map((svc) => {
                  const selected = addons.includes(svc.id)
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      role="checkbox"
                      aria-checked={selected}
                      className={`product-detail__addon${selected ? ' is-selected' : ''}`}
                      onClick={() => toggleAddon(svc.id)}
                    >
                      <span className="product-detail__addon-icon" aria-hidden="true">
                        <Icon name={svc.icon} size={18} />
                      </span>
                      <span className="product-detail__addon-copy">
                        <strong>{svc.title}</strong>
                        <span>{svc.desc}</span>
                      </span>
                      <span className="product-detail__addon-box" aria-hidden="true">
                        <Icon name="checkmark" size={12} />
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="product-detail__group">
              <span className="product-detail__label">4. Quantity</span>
              <div className="product-detail__qty-row">
                <div className="product-detail__qty">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                    −
                  </button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}>
                    +
                  </button>
                </div>
                <span>{qty === 1 ? 'unit' : 'units'}</span>
              </div>
            </div>
          </section>

          <section className="product-detail__card product-detail__summary">
            <h2>Your selection</h2>
            <div className="product-detail__summary-list">
              <div className="product-detail__summary-row">
                <span>Configuration</span>
                <strong>{config}</strong>
              </div>
              <div className="product-detail__summary-row">
                <span>Warranty</span>
                <strong>{warranty}</strong>
              </div>
              <div className="product-detail__summary-row">
                <span>Add-on services</span>
                <strong>{addonLabel}</strong>
              </div>
              <div className="product-detail__summary-row">
                <span>Quantity</span>
                <strong>{qty}</strong>
              </div>
            </div>
            <p className="product-detail__info">
              <Icon name="info" size={16} />
              <span>Pricing and availability are confirmed by your AVP after you send your order.</span>
            </p>
            <div className="product-detail__actions">
              <button type="button" className="product-detail__btn-primary" onClick={handleAddToOrder}>
                Add to order
              </button>
              <Link to="/app/products" className="product-detail__btn-secondary">
                Back to products
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <OrderDrawer
        open={drawerOpen}
        items={drawerItems}
        onUpdateQty={updateCartLineQty}
        onClearCart={clearCart}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  )
}
