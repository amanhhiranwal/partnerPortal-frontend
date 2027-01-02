const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const TOKEN_KEY = 'pp.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
  set: (token, remember) => {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },
}

export async function request(path, { method = 'GET', body, headers = {}, auth = true } = {}) {
  const token = auth ? tokenStore.get() : null
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const detail = data?.detail
    const message = typeof detail === 'string' ? detail : Array.isArray(detail) ? detail.map((d) => d.msg).join(', ') : `Request failed (${res.status})`
    const err = new Error(message)
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  health: () => request('/health', { auth: false }),
  heroSlides: () => request('/hero-slides', { auth: false }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  googleAuth: (credential) => request('/auth/google', { method: 'POST', body: { credential }, auth: false }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: { email }, auth: false }),
  resetPassword: (token, new_password, confirm_password) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: { token, new_password, confirm_password },
      auth: false,
    }),
  me: () => request('/auth/me'),
  representatives: (state) => request(`/representatives${state ? `?state=${encodeURIComponent(state)}` : ''}`, { auth: false }),
  lookupPincode: (pin) => request(`/pincode/${encodeURIComponent(pin)}`, { auth: false }),
  assignedAvp: () => request('/orders/assigned-avp'),
  orders: (days = 90) => request(`/orders${days ? `?days=${encodeURIComponent(days)}` : ''}`),
  createOrder: (payload) => request('/orders', { method: 'POST', body: payload }),
  submitApplication: (form) => request('/applications', { method: 'POST', body: form, auth: false }),
  dashboard: () => request('/dashboard'),
  products: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')).toString()
    return request(`/products${qs ? `?${qs}` : ''}`)
  },
  product: (slug) => request(`/products/${encodeURIComponent(slug)}`),
  news: () => request('/news'),
  blogs: (category) => request(`/blogs${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  specSheets: (company) => request(`/spec-sheets${company ? `?company=${encodeURIComponent(company)}` : ''}`),
  notifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),
  adminApplications: (status = 'submitted') => request(`/admin/applications?status=${encodeURIComponent(status)}`),
  adminApplicationDetail: (id) => request(`/admin/applications/${id}`),
  adminApproveApplication: (id, note) => request(`/admin/applications/${id}/approve`, { method: 'PATCH', body: { note } }),
  adminRejectApplication: (id, note) => request(`/admin/applications/${id}/reject`, { method: 'PATCH', body: { note } }),
  adminUsers: () => request('/admin/users'),
  adminSetUserStatus: (id, is_active) => request(`/admin/users/${id}/status`, { method: 'PATCH', body: { is_active } }),
  downloadSpecSheet: async (id, title) => {
    const res = await fetch(`${BASE_URL}/spec-sheets/${id}/download`, { headers: { Authorization: `Bearer ${tokenStore.get()}` } })
    if (!res.ok) throw new Error('Download failed')
    const url = URL.createObjectURL(await res.blob())
    const a = Object.assign(document.createElement('a'), { href: url, download: `${title}.pdf` })
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  },
}
