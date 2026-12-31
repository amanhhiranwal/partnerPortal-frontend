import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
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
const GOOGLE_REG_KEY = 'pp.google.reg'

function loadGooglePrefill(locationState) {
  if (locationState?.googleRegistrationToken && locationState?.googleUser) {
    return { token: locationState.googleRegistrationToken, user: locationState.googleUser }
  }
  try {
    const raw = sessionStorage.getItem(GOOGLE_REG_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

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

function buildTestForm(currentAccount, lockEmail) {
  const firstName = currentAccount.firstName?.trim() || 'Rohit'
  const lastName = currentAccount.lastName?.trim() || 'Mourya'
  const email = lockEmail && currentAccount.email ? currentAccount.email : currentAccount.email?.trim() || 'test.partner@example.com'
  const fullName = `${firstName} ${lastName}`.trim()

  return {
    account: {
      country: 'India',
      state: 'Delhi',
      city: 'New Delhi',
      representativeId: '1',
      partnerType: 'Distributor',
      designation: 'Director',
      firstName,
      lastName,
      email,
      mobile: '9876543210',
      password: 'TestPassword@123',
      confirmPassword: 'TestPassword@123',
    },
    business: {
      gstin: '07AAAAA0000A1Z4',
      pan: 'AAAAA0000A',
      entityType: 'Private Limited',
      yearEstablished: '2011 – 2020',
      legalName: 'Synergy Demo Traders Pvt Ltd',
      tradeName: 'Synergy Demo',
      pin: '110001',
      city: 'New Delhi',
      district: 'Central Delhi',
      state: 'Delhi',
      address: '42 Connaught Place, Block B',
      godownSame: true,
      godownAddress: '42 Connaught Place, Block B',
      premises: 'Owned',
      rentAgreement: '',
      officePhone: '0114567890',
      officeEmail: email,
      website: 'https://example.com',
      contactPerson: fullName,
      contactDesignation: 'Director',
      contactMobile: '9876543210',
    },
    people: [
      {
        fullName,
        designation: 'Director',
        pan: 'AAAAA0000A',
        aadhaar: '123456789012',
        mobile: '9876543210',
        email,
        address: '42 Connaught Place, New Delhi',
        panCard: '',
        aadhaarCard: '',
        photo: '',
        signature: '',
      },
    ],
    bank: {
      holder: 'Synergy Demo Traders Pvt Ltd',
      bankName: 'HDFC Bank',
      branch: 'Connaught Place',
      accountNumber: '50200012345678',
      confirmAccountNumber: '50200012345678',
      accountType: 'Current',
      ifsc: 'HDFC0001234',
      micr: '110240001',
      cancelledCheque: '',
      statement: '',
      chequeNumber: '000123',
      chequeBank: 'HDFC Bank',
      chequeAccount: '50200012345678',
      chequeScan: '',
    },
    profile: {
      natureOfBusiness: 'Distributor',
      retailers: '11 – 50',
      otherBrands: 'Demo Brand',
      areas: 'Delhi NCR',
      staff: '11 – 25',
      godownArea: '2000 sq ft',
      monthlyPurchase: '₹5 – 25 lakh',
      company: 'Synergy Global',
      productLines: ['Interactive Flat Panels'],
      financials: [
        { year: 'FY 2025-26', turnover: '120', profit: '18', networth: '45' },
        { year: 'FY 2024-25', turnover: '95', profit: '12', networth: '32' },
        { year: 'FY 2023-24', turnover: '78', profit: '9', networth: '24' },
        { year: 'FY 2022-23', turnover: '60', profit: '6', networth: '18' },
      ],
      balanceSheets: '',
    },
    references: {
      suppliers: [
        { name: 'Alpha Electronics Pvt Ltd', contact: 'R. Sharma', phone: '9811100001', address: 'Noida', annual: '25L' },
        { name: 'Beta Power Corp', contact: 'S. Verma', phone: '9811100002', address: 'Gurugram', annual: '18L' },
      ],
      customers: [
        { name: 'Sunrise Academy', contact: 'A. Mehta', phone: '9822200001', address: 'Delhi', annual: '15L' },
        { name: 'Metro Tech Solutions', contact: 'P. Nair', phone: '9822200002', address: 'Faridabad', annual: '12L' },
      ],
    },
    declaration: {
      signatory: fullName,
      designation: 'Director',
      place: 'New Delhi',
      date: todayDMY(),
      signature: fullName,
      accepted: true,
    },
  }
}

export default function Register() {
  const navigate = useNavigate()
  const location = useLocation()
  const [googlePrefill] = useState(() => loadGooglePrefill(location.state))
  const [draft] = useState(loadDraft)
  const [form, setForm] = useState(() => {
    const f = draft?.form ?? initialForm()
    const gUser = googlePrefill?.user
    return {
      ...f,
      account: gUser
        ? {
            ...f.account,
            firstName: gUser.first_name || f.account.firstName,
            lastName: gUser.last_name || f.account.lastName,
            email: gUser.email || f.account.email,
          }
        : f.account,
      declaration: { ...f.declaration, date: f.declaration.date || todayDMY() },
    }
  })
  const [step, setStep] = useState(googlePrefill ? 1 : draft?.step ?? 1)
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

  function fillTestData() {
    setForm((prev) => buildTestForm(prev.account, Boolean(googlePrefill?.token)))
    setErrors({})
    setSubmitError('')
    setStep(7)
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
      const payload = googlePrefill?.token
        ? { ...form, googleRegistrationToken: googlePrefill.token }
        : form
      const res = await api.submitApplication(payload)
      localStorage.removeItem(DRAFT_KEY)
      sessionStorage.removeItem(GOOGLE_REG_KEY)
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
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <p className="register__signin">
                Already registered? <Link to="/sign-in">Sign in</Link>
              </p>
              {import.meta.env.DEV && (
                <Button variant="secondary" size="sm" onClick={fillTestData}>
                  Fill test data (Step 1–7)
                </Button>
              )}
            </div>
          </div>

          <div className="register__card card">
            <Stepper current={step} />

            {googlePrefill?.user?.email && step === 1 && (
              <div className="auth-panel__notice" role="status">
                Signed in with Google (<strong>{googlePrefill.user.email}</strong>). Complete your partner registration below — a Synergy Admin will review and activate your account.
              </div>
            )}

            {step === 1 && (
              <Step1Account
                data={form.account}
                setData={section('account')}
                errors={errors}
                lockEmail={Boolean(googlePrefill?.token)}
              />
            )}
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
