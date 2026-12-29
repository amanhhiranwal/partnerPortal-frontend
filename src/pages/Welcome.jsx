import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import Footer from '../components/Footer'
import Button from '../components/Button'
import Icon from '../components/Icon'
import GoogleSignInButton from '../components/GoogleSignInButton'
import { Checkbox, TextField } from '../components/Field'
import { useAuth } from '../auth/context'
import { api } from '../api/client'

const FALLBACK_HERO_SLIDES = [
  {
    variant: 'h1',
    headline: 'Welcome to the Synergy Global Partner Portal',
    subtitle: 'Connecting partners. Creating opportunities.',
    image_url: '/images/hero/slide-1-energy-skyline.jpg',
  },
  {
    variant: 'h2',
    headline: 'Innovation That Moves Business Forward.',
    subtitle:
      'Explore next-generation energy and technology solutions designed to create impact, drive efficiency and unlock new possibilities.',
    image_url: '/images/hero/slide-2-ev-station.jpg',
  },
  {
    variant: 'h2',
    headline: 'Stronger Together. Growing Together.',
    subtitle:
      'Build meaningful connections, strengthen partnerships and achieve more through a shared vision for success.',
    image_url: '/images/hero/slide-3-partnership.jpg',
  },
  {
    variant: 'h2',
    headline: 'Turning Opportunities Into Growth.',
    subtitle:
      'Discover new business opportunities, access innovative solutions and expand your reach with the Synergy partner ecosystem.',
    image_url: '/images/hero/slide-4-industrial-energy.jpg',
  },
  {
    variant: 'h2',
    headline: 'Everything You Need. All in One Place.',
    subtitle:
      'Access essential resources, product insights, marketing materials and dedicated support to make your partnership more rewarding.',
    image_url: '/images/hero/slide-5-control-room.jpg',
  },
]

export default function Welcome({ initialMode = 'choice' }) {
  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [slides, setSlides] = useState(FALLBACK_HERO_SLIDES)
  const [slide, setSlide] = useState(0)
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    api
      .heroSlides()
      .then((items) => {
        if (active && Array.isArray(items) && items.length > 0) {
          setSlides(items)
        }
      })
      .catch(() => {
        // Keep bundled fallback slides if API is temporarily unavailable.
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((current) => (current + 1) % slides.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [slides.length])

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
        {/* Left ~65%: Full-bleed auto-rotating hero carousel */}
        <section className="hero-carousel" aria-label="Partner Portal highlights">
          {slides.map((item, idx) => (
            <div
              key={item.id ?? item.headline}
              className={`hero-carousel__slide${idx === slide % slides.length ? ' is-active' : ''}`}
              style={{ backgroundImage: `url(${item.image_url})` }}
              aria-hidden={idx !== slide % slides.length}
            >
              <div className="hero-carousel__copy">
                <h1 className={item.variant === 'h2' ? 'hero-carousel__heading--h2' : ''}>{item.headline}</h1>
                <p>{item.subtitle}</p>
              </div>
            </div>
          ))}
        </section>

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
