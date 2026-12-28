import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicHeader from '../../components/PublicHeader'
import Footer from '../../components/Footer'
import Button from '../../components/Button'
import Stepper from './Stepper'
import Step1Account from './Step1Account'
import Step2Business from './Step2Business'
import Step3People from './Step3People'
import Step4Bank from './Step4Bank'
import Step5Profile from './Step5Profile'
import Step6References from './Step6References'
import Step7Review from './Step7Review'
import { STEP_META, initialForm } from './options'
import { validateStep } from './validate'
import { api } from '../../api/client'

const DRAFT_KEY = 'pp.registration.draft.v1'

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const { form, step } = JSON.parse(raw)
    return { form: { ...initialForm(), ...form }, step }
  } catch {
    return null
  }
}

function todayDMY() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())} / ${p(d.getMonth() + 1)} / ${d.getFullYear()}`
}

export default function Register() {
  const navigate = useNavigate()
  const [draft] = useState(loadDraft)
  const [form, setForm] = useState(() => {
    const f = draft?.form ?? initialForm()
    return { ...f, declaration: { ...f.declaration, date: f.declaration.date || todayDMY() } }
  })
  const [step, setStep] = useState(draft?.step ?? 1)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Save a draft locally; passwords are never persisted.
  useEffect(() => {
    const safe = { ...form, account: { ...form.account, password: '', confirmPassword: '' } }
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ form: safe, step }))
  }, [form, step])

  const section = (key) => (updater) =>
    setForm((f) => ({ ...f, [key]: typeof updater === 'function' ? updater(f[key]) : updater }))
  const references = (updater) => setForm((f) => ({ ...f, references: updater(f.references) }))

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function next() {
    const errs = validateStep(step, form)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setStep((s) => Math.min(7, s + 1))
    scrollTop()
  }

  function back() {
    setErrors({})
    setStep((s) => Math.max(1, s - 1))
    scrollTop()
  }

  function goTo(n) {
    setErrors({})
    setStep(n)
    scrollTop()
  }

  async function submit() {
    // Re-validate every step so nothing slips through the Edit shortcuts.
    for (let s = 1; s <= 7; s++) {
      const errs = validateStep(s, form)
      if (Object.keys(errs).length) {
        setErrors(errs)
        setStep(s)
        scrollTop()
        return
      }
    }
    setBusy(true)
    setSubmitError('')
    try {
      const res = await api.submitApplication(form)
      localStorage.removeItem(DRAFT_KEY)
      navigate('/register/submitted', { state: { applicationId: res.application_id, name: form.account.firstName, email: form.account.email } })
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your application. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const meta = STEP_META[step - 1]

  return (
    <div className="page-shell">
      <PublicHeader />
      <main className="register">
        <div className="container container--narrow">
          <div className="register__head">
            <div>
              <p className="eyebrow">Partner registration · Step {step} of 7</p>
              <h1>{meta.title}</h1>
              <p className="register__sub">{meta.sub}</p>
            </div>
            <p className="register__signin">
              Already registered? <Link to="/sign-in">Sign in</Link>
            </p>
          </div>

          <div className="register__card card">
            <Stepper current={step} />

            {step === 1 && <Step1Account data={form.account} setData={section('account')} errors={errors} />}
            {step === 2 && <Step2Business data={form.business} setData={section('business')} errors={errors} />}
            {step === 3 && <Step3People data={form.people} setData={section('people')} errors={errors} />}
            {step === 4 && <Step4Bank data={form.bank} setData={section('bank')} errors={errors} />}
            {step === 5 && <Step5Profile data={form.profile} setData={section('profile')} errors={errors} />}
            {step === 6 && <Step6References data={form.references} setData={references} errors={errors} />}
            {step === 7 && <Step7Review form={form} setDeclaration={section('declaration')} goTo={goTo} errors={errors} />}

            {Object.keys(errors).length > 0 && (
              <p className="form-error" role="alert">
                Please fix the highlighted fields to continue.
              </p>
            )}
            {submitError && (
              <p className="form-error" role="alert">
                {submitError}
              </p>
            )}

            <footer className="register__actions">
              {step === 1 ? (
                <Button to="/" variant="ghost">
                  Back
                </Button>
              ) : (
                <Button variant="ghost" onClick={back}>
                  Back
                </Button>
              )}
              {step < 7 ? (
                <Button onClick={next}>Continue</Button>
              ) : (
                <Button onClick={submit} disabled={busy}>
                  {busy ? 'Submitting…' : 'Submit application'}
                </Button>
              )}
            </footer>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
