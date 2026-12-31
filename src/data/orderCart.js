const CART_KEY = 'pp.order.cart.v1'

export function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function writeCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

export function setCartQty(cart, slug, qty) {
  const next = { ...cart }
  if (qty <= 0) {
    delete next[slug]
  } else {
    next[slug] = qty
  }
  writeCart(next)
  return next
}

export function cartTotals(cart) {
  const entries = Object.values(cart).filter((q) => typeof q === 'number' && q > 0)
  return {
    productCount: entries.length,
    unitCount: entries.reduce((sum, q) => sum + q, 0),
  }
}
