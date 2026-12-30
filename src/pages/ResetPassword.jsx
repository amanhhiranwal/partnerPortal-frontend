import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import Footer from '../components/Footer'
import HeroCarousel from '../components/HeroCarousel'
import Button from '../components/Button'
import Icon from '../components/Icon'
import { TextField } from '../components/Field'
import { api } from '../api/client'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = (params.get('token') || '').trim()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    setBusy(true)
    try {
      await api.resetPassword(token, password, confirmPassword)
      setDone(true)
    } catch (err) {
      if (err.status === 404 || err.status === 405) {
        setError('Reset password endpoint is not yet connected on the backend (frontend UI is ready).')
      } else {
        setError(err.message || 'Could not reset password. The link may be invalid or expired.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page-shell page-shell--fit">
      <PublicHeader />

      <main className="start-split">
        <HeroCarousel />

        <section className="auth-panel" aria-label="Reset password">
          <div className="auth-panel__inner">
            {!token ? (
              <div className="auth-state" role="alert">
                <span className="auth-state__icon auth-state__icon--warn">
                  <Icon name="alert-circle" size={26} />
                </span>
                <div>
                  <h2 className="auth-panel__title">Invalid reset link</h2>
                  <p className="auth-panel__hint">
                    This password reset link is missing a valid token or has expired. Request a new link to continue.
                  </p>
                </div>
                <Button to="/forgot-password" size="lg" block>
                  Request new link
                </Button>
                <Button to="/sign-in" variant="secondary" size="lg" block className="auth-panel__register">
                  Back to sign in
                </Button>
              </div>
            ) : done ? (
              <div className="auth-state" role="status">
                <span className="auth-state__icon auth-state__icon--success">
                  <Icon name="checkmark-circle-2" size={26} />
                </span>
                <div>
                  <h2 className="auth-panel__title">Password updated</h2>
                  <p className="auth-panel__hint">
                    Your password has been reset successfully. You can now sign in with your new password.
                  </p>
                </div>
                <Button to="/sign-in" size="lg" block>
                  Sign in
                </Button>
              </div>
            ) : (
              <form className="auth-panel__form" onSubmit={onSubmit} noValidate>
                <Link to="/sign-in" className="auth-panel__back">
                  <Icon name="arrow-back" size={16} /> Back to sign in
                </Link>

                <div>
                  <h2 className="auth-panel__title">Reset your password</h2>
                  <p className="auth-panel__hint">
                    Choose a strong password with at least 8 characters.
                  </p>
                </div>

                <TextField
                  label="New password"
                  required
                  type="password"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                  autoComplete="new-password"
                />

                <TextField
                  label="Confirm new password"
                  required
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (error) setError('')
                  }}
                  autoComplete="new-password"
                />

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  block
                  disabled={busy || !password || !confirmPassword}
                >
                  {busy ? 'Updating…' : 'Update password'}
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
