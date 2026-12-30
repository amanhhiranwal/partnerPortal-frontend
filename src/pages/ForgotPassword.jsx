import { useState } from 'react'
import { Link } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import Footer from '../components/Footer'
import HeroCarousel from '../components/HeroCarousel'
import Button from '../components/Button'
import Icon from '../components/Icon'
import { TextField } from '../components/Field'
import { api } from '../api/client'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sentMessage, setSentMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_RE.test(trimmed)) {
      setError('Enter a valid work email address.')
      return
    }
    setError('')
    setBusy(true)
    try {
      const res = await api.forgotPassword(trimmed)
      setSentMessage(
        res?.message ||
          `If an account exists for ${trimmed}, we have sent password reset instructions.`,
      )
    } catch (err) {
      setError(err.message || 'Could not send reset instructions. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page-shell page-shell--fit">
      <PublicHeader />

      <main className="start-split">
        <HeroCarousel />

        <section className="auth-panel" aria-label="Forgot password">
          <div className="auth-panel__inner">
            {sentMessage ? (
              <div className="auth-state" role="status">
                <span className="auth-state__icon auth-state__icon--success">
                  <Icon name="checkmark-circle-2" size={26} />
                </span>
                <div>
                  <h2 className="auth-panel__title">Check your email</h2>
                  <p className="auth-panel__hint">{sentMessage}</p>
                  <p className="auth-state__sub">
                    Sent for <strong>{email.trim()}</strong>. Check your spam folder if you don&apos;t see it within a few minutes.
                  </p>
                </div>

                <Button to="/sign-in" size="lg" block>
                  Back to sign in
                </Button>

                <button
                  type="button"
                  className="auth-panel__retry"
                  onClick={() => {
                    setSentMessage('')
                    setError('')
                  }}
                >
                  Didn&apos;t receive it? Try another email
                </button>

                {import.meta.env.DEV && (
                  <Link
                    to="/reset-password?token=demo-token"
                    className="auth-panel__dev-link"
                  >
                    Preview Reset Password page (dev)
                  </Link>
                )}
              </div>
            ) : (
              <form className="auth-panel__form" onSubmit={onSubmit} noValidate>
                <Link to="/sign-in" className="auth-panel__back">
                  <Icon name="arrow-back" size={16} /> Back to sign in
                </Link>

                <div>
                  <h2 className="auth-panel__title">Forgot your password?</h2>
                  <p className="auth-panel__hint">
                    Enter your registered work email and we&apos;ll send you a link to reset your password.
                  </p>
                </div>

                <TextField
                  label="Work email"
                  required
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError('')
                  }}
                  autoComplete="email"
                  error={error}
                />

                <Button type="submit" size="lg" block disabled={busy || !email.trim()}>
                  {busy ? 'Sending…' : 'Send reset link'}
                </Button>

                <div className="auth-panel__divider">
                  <span>Remember your password?</span>
                </div>

                <Button to="/sign-in" variant="secondary" size="lg" block className="auth-panel__register">
                  Sign in
                </Button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
