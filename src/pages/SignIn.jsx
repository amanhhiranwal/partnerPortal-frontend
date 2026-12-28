import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import Logo from '../components/Logo'
import Button from '../components/Button'
import Icon from '../components/Icon'
import { TextField, Checkbox } from '../components/Field'
import { useAuth } from '../auth/context'

const perks = ['Live partner pricing and offers', 'Product specification PDFs', 'Order tracking and invoices']

export default function SignIn() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(form.email, form.password, form.remember)
      navigate('/app')
    } catch (err) {
      setError(err.message || 'Could not sign in')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page-shell">
      <PublicHeader />
      <main className="signin">
        <aside className="signin__panel">
          <div className="signin__panel-inner">
            <Logo light size="lg" />
            <h1>Welcome back, partner</h1>
            <p>Sign in to manage orders, pricing and product resources for Synergy Global and Synergy Power.</p>
            <ul>
              {perks.map((p) => (
                <li key={p}>
                  <Icon name="checkmark-circle-2" size={16} /> {p}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="signin__form-wrap">
          <form className="signin__form" onSubmit={onSubmit} noValidate>
            <h2>Sign in to your account</h2>
            <p className="signin__hint">Use the work email you registered with.</p>

            <TextField label="Work email" required type="email" placeholder="name@company.com" value={form.email} onChange={set('email')} autoComplete="email" />
            <TextField label="Password" required type="password" placeholder="Enter your password" value={form.password} onChange={set('password')} autoComplete="current-password" />

            <div className="signin__row">
              <Checkbox checked={form.remember} onChange={set('remember')}>
                Keep me signed in
              </Checkbox>
              <Link className="text-link" to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" block disabled={busy || !form.email || !form.password}>
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>

            <div className="signin__divider">
              <span>New to Synergy?</span>
            </div>
            <Button to="/register" variant="secondary" block>
              Register new company
            </Button>
          </form>
        </section>
      </main>
    </div>
  )
}
