import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import Footer from '../components/Footer'
import HeroCarousel from '../components/HeroCarousel'
import Button from '../components/Button'
import Icon from '../components/Icon'
import GoogleSignInButton from '../components/GoogleSignInButton'
import { Checkbox, TextField } from '../components/Field'
import { useAuth } from '../auth/context'

export default function Welcome({ initialMode = 'choice' }) {
  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const setField = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setNotice('')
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

  async function onGoogleCredential(credential) {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const res = await loginWithGoogle(credential, form.remember)
      if (res?.status === 'authenticated') {
        navigate('/app')
      } else if (res?.status === 'needs_registration' && res?.registration_token) {
        sessionStorage.setItem(
          'pp.google.reg',
          JSON.stringify({ token: res.registration_token, user: res.user }),
        )
        navigate('/register', {
          state: { googleRegistrationToken: res.registration_token, googleUser: res.user },
        })
      } else {
        setNotice(res?.message || 'Your Google account is pending Synergy approval.')
      }
    } catch (err) {
      setError(err.message || 'Google sign-in failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page-shell page-shell--fit">
      <PublicHeader />

      <main className="start-split">
        <HeroCarousel />

        {/* Right ~35%: Clean auth panel with in-place toggle */}
        <section className="auth-panel" aria-label="Partner account access">
          <div className="auth-panel__inner">
            {mode === 'choice' ? (
              <div className="auth-panel__choice">
                <h2 className="auth-panel__eyebrow">LOGIN</h2>
                <Button size="lg" block onClick={() => setMode('login')}>
                  Login
                </Button>

                <div className="auth-panel__divider">
                  <span>Don&apos;t have an account?</span>
                </div>

                <Button variant="secondary" size="lg" block to="/register" className="auth-panel__register">
                  Register new company
                </Button>
              </div>
            ) : (
              <form className="auth-panel__form" onSubmit={onSubmit} noValidate>
                <button
                  type="button"
                  className="auth-panel__back"
                  onClick={() => {
                    setError('')
                    setNotice('')
                    if (initialMode === 'login') {
                      navigate('/')
                    } else {
                      setMode('choice')
                    }
                  }}
                >
                  <Icon name="arrow-back" size={16} /> Back
                </button>

                <div>
                  <h2 className="auth-panel__title">Sign in to your account</h2>
                  <p className="auth-panel__hint">Use the work email you registered with.</p>
                </div>

                <TextField
                  label="Work email"
                  required
                  type="email"
                  placeholder="name@company.com"
                  value={form.email}
                  onChange={setField('email')}
                  autoComplete="email"
                />
                <TextField
                  label="Password"
                  required
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={setField('password')}
                  autoComplete="current-password"
                />

                <div className="auth-panel__row">
                  <Checkbox checked={form.remember} onChange={setField('remember')}>
                    Keep me signed in
                  </Checkbox>
                  <Link className="text-link auth-panel__forgot" to="/forgot-password">
                    Forgot password?
                  </Link>
                </div>

                {notice && (
                  <p className="auth-panel__notice" role="status">
                    {notice}
                  </p>
                )}

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                <Button type="submit" size="lg" block disabled={busy || !form.email || !form.password}>
                  {busy ? 'Signing in…' : 'Sign in'}
                </Button>

                <div className="auth-panel__divider">
                  <span>or</span>
                </div>

                <GoogleSignInButton
                  disabled={busy}
                  onCredential={onGoogleCredential}
                  onError={(msg) => {
                    setNotice('')
                    setError(msg)
                  }}
                />

                <div className="auth-panel__divider">
                  <span>New to Synergy?</span>
                </div>

                <Button variant="secondary" size="lg" block to="/register" className="auth-panel__register">
                  Register new company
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
