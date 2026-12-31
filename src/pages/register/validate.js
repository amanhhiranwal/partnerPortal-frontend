const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i
const PAN = /^[A-Z]{5}\d{4}[A-Z]$/i
const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/i
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const GST_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const VALID_PAN_ENTITY_CODES = new Set('ABCFGHLJPT')
const cleanTaxId = (v) => String(v || '').replace(/\s+/g, '').toUpperCase()
const validStateCode = (code) => {
  const n = Number(code)
  return (n >= 1 && n <= 38) || code === '97' || code === '99'
}
const gstinChecksumChar = (gstin14) => {
  let factor = 1
  let total = 0
  for (const ch of gstin14) {
    const code = GST_CHARS.indexOf(ch) * factor
    factor = factor === 1 ? 2 : 1
    total += Math.floor(code / 36) + (code % 36)
  }
  return GST_CHARS[(36 - (total % 36)) % 36]
}
const panError = (v) => {
  const pan = cleanTaxId(v)
  if (!PAN.test(pan)) return 'Enter a valid PAN (e.g. ABCDE1234F)'
  if (!VALID_PAN_ENTITY_CODES.has(pan[3])) return 'Invalid PAN entity code (4th character)'
  return ''
}
const gstinError = (v) => {
  const gstin = cleanTaxId(v)
  if (!GSTIN.test(gstin)) return 'Enter a valid 15-character GSTIN'
  if (!validStateCode(gstin.slice(0, 2))) return 'Invalid GSTIN state code'
  if (!VALID_PAN_ENTITY_CODES.has(gstin[5])) return 'Invalid entity code in GSTIN'
  if (gstin[14] !== gstinChecksumChar(gstin.slice(0, 14))) return 'Invalid GSTIN check digit'
  return ''
}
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
    const gstErr = gstinError(b.gstin)
    const pErr = panError(b.pan)
    if (gstErr) e.gstin = gstErr
    if (pErr) e.pan = pErr
    else if (!gstErr && cleanTaxId(b.gstin).slice(2, 12) !== cleanTaxId(b.pan)) e.pan = 'Firm PAN must match the PAN inside GSTIN'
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
      const pErr = panError(p.pan)
      if (pErr) e[`${i}.pan`] = pErr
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
