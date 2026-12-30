const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i
const PAN = /^[A-Z]{5}\d{4}[A-Z]$/i
const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/i
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const digits = (v) => String(v || '').replace(/\D/g, '')
const validPhone = (v, code = '+91') => {
  const len = digits(v).length
  return code === '+91' ? len === 10 : len >= 7 && len <= 15
}
const phoneMsg = (code = '+91') => (code === '+91' ? 'Enter a 10-digit mobile number' : 'Enter a valid 7 to 15 digit number')
const req = (errs, key, v, msg = 'Required') => { if (!String(v ?? '').trim()) errs[key] = msg }

export function validateStep(step, form) {
  const e = {}
  if (step === 1) {
    const a = form.account
    ;['country', 'state', 'city', 'partnerType', 'designation', 'firstName', 'lastName'].forEach((k) => req(e, k, a[k]))
    if (!EMAIL.test(a.email)) e.email = 'Enter a valid work email'
    if (!validPhone(a.mobile, a.countryCode || '+91')) e.mobile = phoneMsg(a.countryCode || '+91')
    if ((a.password || '').length < 8) e.password = 'Use at least 8 characters'
    if (a.confirmPassword !== a.password) e.confirmPassword = 'Passwords do not match'
  }
  if (step === 2) {
    const b = form.business
    if (!GSTIN.test(b.gstin)) e.gstin = 'Enter a valid 15-character GSTIN'
    if (!PAN.test(b.pan)) e.pan = 'Enter a valid PAN (e.g. ABCDE1234F)'
    ;['entityType', 'yearEstablished', 'legalName', 'city', 'district', 'state', 'address', 'contactPerson', 'contactDesignation'].forEach((k) => req(e, k, b[k]))
    if (digits(b.pin).length !== 6) e.pin = 'Enter a 6-digit PIN code'
    if (!b.godownSame) req(e, 'godownAddress', b.godownAddress)
    if (!digits(b.officePhone)) e.officePhone = 'Required'
    if (!EMAIL.test(b.officeEmail)) e.officeEmail = 'Enter a valid email'
    if (!validPhone(b.contactMobile, b.contactMobileCode || '+91')) e.contactMobile = phoneMsg(b.contactMobileCode || '+91')
  }
  if (step === 3) {
    form.people.forEach((p, i) => {
      req(e, `${i}.fullName`, p.fullName)
      req(e, `${i}.designation`, p.designation)
      if (!PAN.test(p.pan)) e[`${i}.pan`] = 'Enter a valid PAN'
      if (digits(p.aadhaar).length !== 12) e[`${i}.aadhaar`] = 'Enter a 12-digit Aadhaar number'
      if (!validPhone(p.mobile, p.mobileCode || '+91')) e[`${i}.mobile`] = phoneMsg(p.mobileCode || '+91')
      if (!EMAIL.test(p.email)) e[`${i}.email`] = 'Enter a valid email'
      req(e, `${i}.address`, p.address)
    })
  }
  if (step === 4) {
    const k = form.bank
    ;['holder', 'bankName', 'branch', 'accountType', 'chequeBank', 'chequeAccount'].forEach((f) => req(e, f, k[f]))
    if (!/^\d{9,18}$/.test(k.accountNumber)) e.accountNumber = 'Enter a valid account number'
    if (k.confirmAccountNumber !== k.accountNumber) e.confirmAccountNumber = 'Account numbers do not match'
    if (!IFSC.test(k.ifsc)) e.ifsc = 'Enter a valid IFSC (e.g. HDFC0001234)'
    if (!/^\d{6}$/.test(k.chequeNumber)) e.chequeNumber = 'Enter the 6-digit cheque number'
  }
  if (step === 5) {
    const p = form.profile
    ;['natureOfBusiness', 'retailers', 'areas', 'staff', 'monthlyPurchase', 'company'].forEach((f) => req(e, f, p[f]))
  }
  if (step === 6) {
    form.references.suppliers.slice(0, 2).forEach((r, i) => req(e, `suppliers.${i}.name`, r.name))
    form.references.customers.slice(0, 2).forEach((r, i) => req(e, `customers.${i}.name`, r.name))
  }
  if (step === 7) {
    const d = form.declaration
    req(e, 'signatory', d.signatory)
    req(e, 'declDesignation', d.designation)
    req(e, 'place', d.place)
    if (!d.accepted) e.accepted = 'Please accept the declaration to submit'
  }
  return e
}
