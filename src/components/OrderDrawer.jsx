import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'
import { api } from '../api/client'
import { formatLineOptions } from '../data/orderCart'
import './OrderDrawer.css'

function avpInitials(name) {
  const words = String(name || '')
    .replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!words.length) return 'SG'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[1][0]}`.toUpperCase()
}

function DrawerThumb({ src, alt }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className="order-drawer__thumb" role="img" aria-label={alt}>
        <Icon name="monitor" size={20} />
      </div>
    )
  }
  return (
    <div className="order-drawer__thumb">
      <img src={src} alt={alt} onError={() => setFailed(true)} />
    </div>
  )
}

export default function OrderDrawer({ open, items, onUpdateQty, onClearCart, onClose }) {
  const [avp, setAvp] = useState(null)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(null)

  useEffect(() => {
    if (!open) return undefined
    let active = true
    api
      .assignedAvp()
      .then((res) => {
        if (active) setAvp(res || null)
      })
      .catch(() => {
        if (active) setAvp(null)
      })
    return () => {
      active = false
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  })

  if (!open) return null

  const productCount = submitted ? submitted.product_count : items.length
  const totalUnits = submitted ? submitted.total_units : items.reduce((sum, i) => sum + i.quantity, 0)
  const avpName = avp?.name || 'Your assigned AVP'
  const avpSubtitle = avp ? `${avp.name} · ${avp.role}, ${avp.territory}` : 'Your assigned Synergy AVP'

  function handleClose() {
    setError('')
    if (submitted) {
      setSubmitted(null)
      setNote('')
    }
    onClose()
  }

  async function handleSend() {
    if (!items.length || submitting) return
    setSubmitting(true)
    setError('')
    try {
      const order = await api.createOrder({
        items: items.map((i) => ({
          slug: i.product.slug,
          quantity: i.quantity,
          configuration: i.configuration || '',
          warranty: i.warranty || '',
          addons: Array.isArray(i.addons) ? i.addons : [],
        })),
        note,
      })
      setSubmitted(order)
      onClearCart()
    } catch (err) {
      setError(err.message || 'Could not send your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <div
      className="order-drawer__backdrop"
      role="presentation"
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(16, 24, 40, 0.45)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <aside
        className="order-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-drawer-title"
        style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '440px', maxWidth: '100vw', zIndex: 1001 }}
      >
        <header className="order-drawer__header">
          <div>
            <h2 id="order-drawer-title">Review your order</h2>
            <p>
              {productCount} {productCount === 1 ? 'product' : 'products'} · {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
            </p>
          </div>
          <button type="button" className="order-drawer__close" aria-label="Close drawer" onClick={handleClose}>
            <Icon name="close" size={18} />
          </button>
        </header>

        {submitted ? (
          <div className="order-drawer__sent">
            <span className="order-drawer__sent-icon" aria-hidden="true">
              <Icon name="checkmark-circle-2" size={32} />
            </span>
            <h3>Order sent to your AVP</h3>
            <p>
              {submitted.avp?.name || avpName} will review your order and confirm pricing and availability. You will be notified once it is confirmed.
            </p>
            <span className="order-drawer__order-no">{submitted.order_no}</span>
            <button type="button" className="order-drawer__btn-primary" onClick={handleClose}>
              Done
            </button>
          </div>
        ) : (
          <div className="order-drawer__body">
            <div className="order-drawer__avp">
              <span className="order-drawer__avatar" aria-hidden="true">
                {avpInitials(avp?.name)}
              </span>
              <div className="order-drawer__avp-text">
                <span>Sending to your assigned AVP</span>
                <strong>{avpSubtitle}</strong>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="order-drawer__empty">
                <p>No products added yet.</p>
                <span>Add products from the catalogue to review and send your order to your AVP.</span>
              </div>
            ) : (
              <ul className="order-drawer__lines">
                {items.map((item) => {
                  const { product, quantity } = item
                  const lineKey = item.key || product.slug
                  const sku = product.sku || ''
                  const optionsText = formatLineOptions(item)
                  return (
                    <li key={lineKey} className="order-drawer__line">
                      <DrawerThumb src={product.image} alt={product.name} />
                      <div className="order-drawer__meta">
                        <strong>{product.name}</strong>
                        {sku && <span>{sku}</span>}
                        {optionsText && <span className="order-drawer__options">{optionsText}</span>}
                        <button type="button" className="order-drawer__remove" onClick={() => onUpdateQty(lineKey, 0)}>
                          Remove
                        </button>
                      </div>
                      <div className="order-drawer__stepper" role="group" aria-label={`Quantity for ${product.name}`}>
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => onUpdateQty(lineKey, quantity - 1)}
                        >
                          −
                        </button>
                        <span aria-live="polite">{quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => onUpdateQty(lineKey, quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="order-drawer__note">
              <label htmlFor="order-avp-note">Note for your AVP</label>
              <textarea
                id="order-avp-note"
                rows={2}
                placeholder="Delivery location, timeline or special requirements"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={2000}
              />
            </div>

            <div className="order-drawer__summary">
              <div className="order-drawer__summary-row">
                <span>Products</span>
                <strong>{productCount}</strong>
              </div>
              <div className="order-drawer__summary-row">
                <span>Total units</span>
                <strong>{totalUnits}</strong>
              </div>
              <p className="order-drawer__disclaimer">Pricing and availability are confirmed by your AVP.</p>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <div className="order-drawer__spacer" />

            <div className="order-drawer__actions">
              <button
                type="button"
                className="order-drawer__btn-primary"
                disabled={items.length === 0 || submitting}
                onClick={handleSend}
              >
                {submitting ? 'Sending…' : 'Send order to AVP'}
              </button>
              <button type="button" className="order-drawer__btn-secondary" onClick={handleClose}>
                Continue browsing
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  )
}
