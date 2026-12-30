// Dropdown options. The Figma prototype shows only the closed dropdowns, so these lists are
// sensible defaults — edit them (or serve them from the API) as the business confirms values.
export const COUNTRY_CODES = [
  { iso: 'IN', name: 'India', flag: '🇮🇳', dialCode: '+91', placeholder: '98765 43210', digits: 10 },
  { iso: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dialCode: '+971', placeholder: '50 123 4567', digits: 9 },
  { iso: 'US', name: 'United States', flag: '🇺🇸', dialCode: '+1', placeholder: '201 555 0123', digits: 10 },
  { iso: 'GB', name: 'United Kingdom', flag: '🇬🇧', dialCode: '+44', placeholder: '7700 900123', digits: 10 },
  { iso: 'SG', name: 'Singapore', flag: '🇸🇬', dialCode: '+65', placeholder: '8123 4567', digits: 8 },
  { iso: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', dialCode: '+966', placeholder: '50 123 4567', digits: 9 },
  { iso: 'QA', name: 'Qatar', flag: '🇶🇦', dialCode: '+974', placeholder: '3312 3456', digits: 8 },
  { iso: 'OM', name: 'Oman', flag: '🇴🇲', dialCode: '+968', placeholder: '9212 3456', digits: 8 },
  { iso: 'NP', name: 'Nepal', flag: '🇳🇵', dialCode: '+977', placeholder: '984 123 4567', digits: 10 },
  { iso: 'BD', name: 'Bangladesh', flag: '🇧🇩', dialCode: '+880', placeholder: '1712 345678', digits: 10 },
  { iso: 'LK', name: 'Sri Lanka', flag: '🇱🇰', dialCode: '+94', placeholder: '71 234 5678', digits: 9 },
  { iso: 'AU', name: 'Australia', flag: '🇦🇺', dialCode: '+61', placeholder: '412 345 678', digits: 9 },
  { iso: 'DE', name: 'Germany', flag: '🇩🇪', dialCode: '+49', placeholder: '1512 3456789', digits: 11 },
]

export const COUNTRIES = COUNTRY_CODES.map((c) => c.name)

export const countryByName = (name) => COUNTRY_CODES.find((c) => c.name === name) || COUNTRY_CODES[0]
export const countryByDialCode = (code) => COUNTRY_CODES.find((c) => c.dialCode === code) || COUNTRY_CODES[0]

export const STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]

export const PARTNER_TYPES = ['Distributor', 'Dealer', 'System integrator', 'Reseller']
export const DESIGNATIONS = ['Proprietor', 'Partner', 'Director', 'Managing Director', 'Manager', 'Accounts head', 'Sales head']
export const ENTITY_TYPES = ['Proprietorship', 'Partnership', 'LLP', 'Private Limited', 'Public Limited']
export const ESTABLISHMENT_YEARS = ['Before 2000', '2000 – 2010', '2011 – 2020', '2021 – 2026']
export const PREMISES = ['Owned', 'Rented', 'Leased']
export const ACCOUNT_TYPES = ['Current', 'Savings', 'Cash credit', 'Overdraft']
export const NATURE_OF_BUSINESS = ['Distributor', 'Dealer', 'System integrator', 'Retailer', 'Trader']
export const RETAILER_RANGES = ['1 – 10', '11 – 50', '51 – 100', '100+']
export const STAFF_RANGES = ['1 – 10', '11 – 25', '26 – 50', '50+']
export const MONTHLY_PURCHASE = ['Below ₹5 lakh', '₹5 – 25 lakh', '₹25 – 100 lakh', 'Above ₹100 lakh']
export const COMPANIES = ['Synergy Global', 'Synergy Power']

export const PRODUCT_LINES = {
  'Synergy Global': ['Interactive Flat Panels', 'LED Video Walls', 'Kiosk Displays', 'OPS PCs', 'All-in-One PCs'],
  'Synergy Power': ['EV Charging', 'UPS & Backup Power', 'Battery & Energy Storage', 'Solar & Renewables'],
}

export const STEPS = ['Account', 'Business', 'People', 'Bank', 'Profile', 'References', 'Review']

export const STEP_META = [
  { title: 'Start your partner registration', sub: 'Choose your region and Synergy representative, then create your login.' },
  { title: 'Business details', sub: 'Enter details exactly as they appear on your PAN and GST records.' },
  { title: 'Proprietor, partners & directors', sub: 'List every proprietor, partner or director of the firm.' },
  { title: 'Bank details & security cheque', sub: 'All payments to Synergy must come from this account only.' },
  { title: 'Business profile & financials', sub: 'Tell us about your operations and the last four years of financials.' },
  { title: 'Trade references', sub: 'Section F (mandatory). Add at least two suppliers and two customers you currently work with.' },
  { title: 'Review & declaration', sub: 'Check your details, then sign the declaration to submit.' },
]

export const FINANCIAL_YEARS = ['FY 2025-26', 'FY 2024-25', 'FY 2023-24', 'FY 2022-23']

export const emptyPerson = () => ({
  fullName: '', designation: '', pan: '', aadhaar: '', mobileCode: '+91', mobile: '', email: '', address: '',
  panCard: '', aadhaarCard: '', photo: '', signature: '',
})
export const emptyRef = () => ({ name: '', contact: '', phone: '', address: '', annual: '' })

export const initialForm = () => ({
  account: {
    country: 'India', state: '', city: '', representativeId: '',
    partnerType: '', designation: '', firstName: '', lastName: '', email: '', countryCode: '+91', mobile: '', password: '', confirmPassword: '',
  },
  business: {
    gstin: '', pan: '', entityType: '', yearEstablished: '', legalName: '', tradeName: '',
    pin: '', city: '', district: '', state: '', address: '',
    godownSame: false, godownAddress: '', premises: '', rentAgreement: '',
    officePhoneCode: '+91', officePhone: '', officeEmail: '', website: '', contactPerson: '', contactDesignation: '', contactMobileCode: '+91', contactMobile: '',
  },
  people: [emptyPerson()],
  bank: {
    holder: '', bankName: '', branch: '', accountNumber: '', confirmAccountNumber: '', accountType: '', ifsc: '', micr: '',
    cancelledCheque: '', statement: '',
    chequeNumber: '', chequeBank: '', chequeAccount: '', chequeScan: '',
  },
  profile: {
    natureOfBusiness: '', retailers: '', otherBrands: '', areas: '', staff: '', godownArea: '', monthlyPurchase: '',
    company: '', productLines: [],
    financials: FINANCIAL_YEARS.map((fy) => ({ year: fy, turnover: '', profit: '', networth: '' })),
    balanceSheets: '',
  },
  references: { suppliers: [emptyRef(), emptyRef()], customers: [emptyRef(), emptyRef()] },
  declaration: { signatory: '', designation: '', place: '', date: '', signature: '', accepted: false },
})
