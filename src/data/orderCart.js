const CART_KEY = 'pp.order.cart.v1'

export function normalizeLine(key, raw) {
  if (typeof raw === 'number') {
    return raw > 0 ? { key, slug: key, quantity: raw, configuration: '', warranty: '', addons: [] } : null
  }
  if (raw && typeof raw === 'object' && typeof raw.slug === 'string' && raw.quantity > 0) {
    return {
      key,
      slug: raw.slug,
      quantity: raw.quantity,
      configuration: String(raw.configuration || ''),
      warranty: String(raw.warranty || ''),
      addons: Array.isArray(raw.addons) ? raw.addons.filter(Boolean) : [],
    }
  }
  return null
}

export function makeLineKey(slug, configuration = '', warranty = '', addons = []) {
  const cfg = String(configuration || '').trim()
  const war = String(warranty || '').trim()
  const sortedAddons = [...new Set((addons || []).map((a) => String(a).trim()).filter(Boolean))].sort()
  if (!cfg && !war && sortedAddons.length === 0) return slug
  return `${slug}::${cfg}::${war}::${sortedAddons.join('|')}`
}

export function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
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

export function getCartLines(cart) {
  const lines = []
  for (const [key, raw] of Object.entries(cart || {})) {
    const line = normalizeLine(key, raw)
    if (line) lines.push(line)
  }
  return lines
}

export function getProductQty(cart, slug) {
  return getCartLines(cart)
    .filter((l) => l.slug === slug)
    .reduce((sum, l) => sum + l.quantity, 0)
}

export function addCartLine(cart, { slug, quantity = 1, configuration = '', warranty = '', addons = [] }) {
  const sortedAddons = [...new Set((addons || []).map((a) => String(a).trim()).filter(Boolean))].sort()
  const key = makeLineKey(slug, configuration, warranty, sortedAddons)
  const existing = normalizeLine(key, cart?.[key])
  const nextQty = (existing?.quantity || 0) + quantity
  const next = { ...cart }
  if (nextQty <= 0) {
    delete next[key]
  } else if (!configuration && !warranty && sortedAddons.length === 0) {
    next[key] = nextQty
  } else {
    next[key] = {
      slug,
      quantity: nextQty,
      configuration: String(configuration || '').trim(),
      warranty: String(warranty || '').trim(),
      addons: sortedAddons,
    }
  }
  writeCart(next)
  return next
}

export function setCartLineQty(cart, key, qty) {
  const next = { ...cart }
  if (qty <= 0) {
    delete next[key]
  } else {
    const existing = normalizeLine(key, next[key])
    if (existing && (existing.configuration || existing.warranty || existing.addons.length > 0)) {
      next[key] = {
        slug: existing.slug,
        quantity: qty,
        configuration: existing.configuration,
        warranty: existing.warranty,
        addons: existing.addons,
      }
    } else {
      next[key] = qty
    }
  }
  writeCart(next)
  return next
}

// Updates total quantity for a product slug from the Products catalogue cards.
export function setCartQty(cart, slug, nextQty) {
  const existingLines = getCartLines(cart).filter((l) => l.slug === slug)
  const next = { ...cart }
  if (existingLines.length <= 1) {
    const targetKey = existingLines[0]?.key || slug
    return setCartLineQty(cart, targetKey, nextQty)
  }
  // If multiple configured variants exist for the same slug, adjust the last variant cleanly.
  const currentTotal = existingLines.reduce((sum, l) => sum + l.quantity, 0)
  const delta = nextQty - currentTotal
  if (nextQty <= 0) {
    for (const l of existingLines) delete next[l.key]
    writeCart(next)
    return next
  }
  const last = existingLines[existingLines.length - 1]
  return setCartLineQty(cart, last.key, last.quantity + delta)
}

export function formatLineOptions(item) {
  const parts = []
  if (item?.configuration) parts.push(item.configuration)
  if (item?.warranty) parts.push(`${item.warranty} warranty`)
  if (Array.isArray(item?.addons) && item.addons.length > 0) parts.push(item.addons.join(', '))
  return parts.join(' · ')
}

export function cartTotals(cart) {
  const lines = getCartLines(cart)
  return {
    productCount: lines.length,
    unitCount: lines.reduce((sum, l) => sum + l.quantity, 0),
  }
}
