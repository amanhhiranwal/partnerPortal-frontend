import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { api } from '../api/client'
import { addCartLine, cartTotals, formatLineOptions, readCart } from '../data/orderCart'
import '../components/OrderDrawer.css'
import './Orders.css'

const STATUS_LABEL = {
  sent_to_avp: 'Sent to AVP',
  confirmed: 'Confirmed',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
}

const PROGRESS_STEPS = [
  { title: 'Order sent to AVP', desc: 'Your order was submitted' },
  { title: 'AVP review', desc: 'Pricing and availability are checked' },
  { title: 'Confirmed', desc: 'Your AVP confirmed the order' },
  { title: 'Dispatched', desc: 'Shipped from the Synergy warehouse' },
  { title: 'Delivered', desc: 'Delivered to your site' },
]

function completedStepCount(status) {
  switch (status) {
    case 'delivered':
      return 5
    case 'dispatched':
      return 4
    case 'confirmed':
      return 3
    case 'sent_to_avp':
    default:
      return 2
  }
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return '—'
  }
}

function formatProductsSummary(items = [], fallbackCount = 0) {
  if (!items.length) return `${fallbackCount} ${fallbackCount === 1 ? 'product' : 'products'}`
  if (items.length === 1) return items[0].product_name
  return `${items[0].product_name} + ${items.length - 1} more`
}

function TruckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="1" y="4" width="14" height="12" rx="1.5" />
      <path d="M15 8h4l3 3.5V16h-7V8z" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  )
}

function OrderDetailDrawer({ order, onReorder, onClose }) {
  useEffect(() => {
    if (!order) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [order, onClose])

  if (!order) return null

  const doneCount = completedStepCount(order.status)

  return createPortal(
    <div
      className="order-drawer__backdrop"
      role="presentation"
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(16, 24, 40, 0.45)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside
        className="order-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-detail-title"
        style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '440px', maxWidth: '100vw', zIndex: 1001 }}
      >
        <header className="order-drawer__header">
          <div>
            <h2 id="order-detail-title">{order.order_no}</h2>
            <div className="order-detail__badge-row">
              <span className={`order-status order-status--${order.status}`}>
                {STATUS_LABEL[order.status] || order.status}
              </span>
            </div>
          </div>
          <button type="button" className="order-drawer__close" aria-label="Close order details" onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="order-drawer__body">
          <div className="order-detail__meta">
            <div className="order-detail__meta-row">
              <span>Order date</span>
              <strong>{formatDate(order.created_at)}</strong>
            </div>
            <div className="order-detail__meta-row">
              <span>Products</span>
              <strong>{order.product_count}</strong>
            </div>
            <div className="order-detail__meta-row">
              <span>Total units</span>
              <strong>{order.total_units}</strong>
            </div>
            <div className="order-detail__meta-row">
              <span>Your AVP</span>
              <strong>{order.avp?.name || 'Assigned AVP'}</strong>
            </div>
            {order.note && (
              <div className="order-detail__meta-row">
                <span>Note</span>
                <strong>{order.note}</strong>
              </div>
            )}
          </div>

          <section className="order-detail__section">
            <h3>Items</h3>
            <ul className="order-detail__items">
              {(order.items || []).map((item) => {
                const optionsText = formatLineOptions(item)
                return (
                  <li key={item.id} className="order-detail__item">
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>
                    {optionsText && <small>{optionsText}</small>}
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="order-detail__section">
            <h3>Order progress</h3>
            <ol className="order-timeline">
              {PROGRESS_STEPS.map((step, idx) => {
                const isDone = idx < doneCount
                return (
                  <li key={step.title} className={`order-timeline__step${isDone ? ' is-done' : ''}`}>
                    <span className="order-timeline__marker" aria-hidden="true">
                      {isDone && <Icon name="checkmark" size={12} />}
                    </span>
                    <div className="order-timeline__copy">
                      <strong>{step.title}</strong>
                      <span>{step.desc}</span>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          <div className="order-drawer__spacer" />

          <div className="order-drawer__actions">
            <button type="button" className="order-drawer__btn-primary" onClick={() => onReorder(order)}>
              Reorder these items
            </button>
            <button type="button" className="order-drawer__btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body,
  )
}

export default function Orders() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const { productCount: cartCount } = useMemo(() => cartTotals(readCart()), [])

  useEffect(() => {
    let active = true
    Promise.all([api.orders(90), api.products().catch(() => [])])
      .then(([rows, prods]) => {
        if (!active) return
        setOrders(Array.isArray(rows) ? rows : [])
        setProducts(Array.isArray(prods) ? prods : [])
      })
      .catch((e) => {
        if (active) setError(e.message || 'Could not load orders')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function handleReorder(order) {
    const byId = new Map(products.map((p) => [p.id, p.slug]))
    const bySku = new Map(products.filter((p) => p.sku).map((p) => [p.sku, p.slug]))
    let nextCart = readCart()
    for (const item of order.items || []) {
      const slug = byId.get(item.product_id) || bySku.get(item.sku)
      if (slug) {
        nextCart = addCartLine(nextCart, {
          slug,
          quantity: item.quantity,
          configuration: item.configuration || '',
          warranty: item.warranty || '',
          addons: Array.isArray(item.addons) ? item.addons : [],
        })
      }
    }
    setSelectedOrder(null)
    navigate('/app/products')
  }

  const inProgress = orders.filter((o) => o.status !== 'delivered')
  const completed = orders.filter((o) => o.status === 'delivered')
  const awaitingAvp = orders.filter((o) => o.status === 'sent_to_avp').length
  const onTheWay = orders.filter((o) => o.status === 'dispatched').length

  const visible = tab === 'in_progress' ? inProgress : tab === 'completed' ? completed : orders

  return (
    <div className="container orders-page">
      <nav className="products-breadcrumb" aria-label="Breadcrumb">
        <Link to="/app">Home</Link>
        <Icon name="arrow-ios-forward" size={14} className="products-breadcrumb__sep" />
        <span>Orders</span>
      </nav>

      <header className="orders-header">
        <div>
          <h1>Orders</h1>
          <p>Track your orders and see your full order history.</p>
        </div>
        <Link to="/app/products" className="orders-header__cta">
          <Icon name="plus" size={16} /> New order
        </Link>
      </header>

      <section className="orders-kpis" aria-label="Order summary">
        <div className="orders-kpi">
          <div className="orders-kpi__top">
            <span className="orders-kpi__icon" aria-hidden="true">
              <Icon name="shopping-cart" size={18} />
            </span>
            <span className="orders-kpi__label">In your order</span>
          </div>
          <strong>{cartCount}</strong>
          <p className="orders-kpi__sub">Products ready to send</p>
        </div>
        <div className="orders-kpi">
          <div className="orders-kpi__top">
            <span className="orders-kpi__icon" aria-hidden="true">
              <Icon name="clock" size={18} />
            </span>
            <span className="orders-kpi__label">Awaiting AVP</span>
          </div>
          <strong>{awaitingAvp}</strong>
          <p className="orders-kpi__sub">Orders under review</p>
        </div>
        <div className="orders-kpi">
          <div className="orders-kpi__top">
            <span className="orders-kpi__icon" aria-hidden="true">
              <TruckIcon />
            </span>
            <span className="orders-kpi__label">On the way</span>
          </div>
          <strong>{onTheWay}</strong>
          <p className="orders-kpi__sub">Dispatched to your site</p>
        </div>
        <div className="orders-kpi">
          <div className="orders-kpi__top">
            <span className="orders-kpi__icon" aria-hidden="true">
              <Icon name="checkmark-circle-2" size={18} />
            </span>
            <span className="orders-kpi__label">Delivered</span>
          </div>
          <strong>{completed.length}</strong>
          <p className="orders-kpi__sub">In the last 90 days</p>
        </div>
      </section>

      <section className="orders-card">
        <div className="orders-card__head">
          <h2>Order history</h2>
          <span className="orders-card__period">Last 90 days</span>
        </div>

        <div className="orders-tabs" role="tablist" aria-label="Filter orders">
          <button type="button" role="tab" aria-selected={tab === 'all'} className={`orders-tab${tab === 'all' ? ' is-active' : ''}`} onClick={() => setTab('all')}>
            All orders <span className="orders-tab__count">{orders.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={tab === 'in_progress'} className={`orders-tab${tab === 'in_progress' ? ' is-active' : ''}`} onClick={() => setTab('in_progress')}>
            In progress <span className="orders-tab__count">{inProgress.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={tab === 'completed'} className={`orders-tab${tab === 'completed' ? ' is-active' : ''}`} onClick={() => setTab('completed')}>
            Completed <span className="orders-tab__count">{completed.length}</span>
          </button>
        </div>

        {error && (
          <div style={{ padding: 24 }}>
            <p className="form-error" role="alert">
              {error}
            </p>
          </div>
        )}
        {loading && !error && (
          <div className="orders-empty">
            <p>Loading orders…</p>
          </div>
        )}
        {!loading && !error && visible.length === 0 && (
          <div className="orders-empty">
            <strong>No orders here yet</strong>
            <p>Add products from the catalogue and send an order to your AVP.</p>
            <Link to="/app/products" className="btn btn--secondary btn--sm">
              Browse products
            </Link>
          </div>
        )}

        {!loading && !error && visible.length > 0 && (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Products</th>
                  <th>Units</th>
                  <th>AVP</th>
                  <th>Status</th>
                  <th aria-label="Order details" />
                </tr>
              </thead>
              <tbody>
                {visible.map((o) => (
                  <tr
                    key={o.id}
                    className="orders-table__row"
                    onClick={() => setSelectedOrder(o)}
                  >
                    <td className="orders-table__no">{o.order_no}</td>
                    <td>{formatDate(o.created_at)}</td>
                    <td>{formatProductsSummary(o.items, o.product_count)}</td>
                    <td>{o.total_units}</td>
                    <td>{o.avp?.name || 'Assigned AVP'}</td>
                    <td>
                      <span className={`order-status order-status--${o.status}`}>
                        {STATUS_LABEL[o.status] || o.status}
                      </span>
                    </td>
                    <td className="orders-table__action">
                      <button
                        type="button"
                        className="orders-table__icon-btn"
                        aria-label={`View status for ${o.order_no}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedOrder(o)
                        }}
                      >
                        <Icon name="arrow-ios-forward" size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <OrderDetailDrawer
        order={selectedOrder}
        onReorder={handleReorder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  )
}
