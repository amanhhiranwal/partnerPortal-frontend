import { TextField, SelectField, UploadField } from '../../components/Field'
import Icon from '../../components/Icon'
import { Section } from './SectionHeader'
import { ACCOUNT_TYPES } from './options'

const TERMS = [
  'All supplies are against 100% advance payment unless credit is formally approved under the company’s credit policy.',
  'Orders are dispatched only after payment is realised in the company’s bank account.',
  'Payment by RTGS / NEFT / IMPS / cheque from your registered bank account only. No cash and no third-party payments.',
  'No sales employee is authorised to promise or approve credit outside this policy.',
]

export default function Step4Bank({ data, setData, errors }) {
  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.value }))
  const file = (k) => ({ value: data[k], onChange: (f) => setData((d) => ({ ...d, [k]: f?.name ?? '' })) })
  return (
    <>
      <Section title="Bank account" sub="Attach a cancelled cheque and the last 6 months’ statement of this account.">
        <div className="grid grid--2">
          <TextField label="Account holder name" required placeholder="As per bank records" value={data.holder} onChange={set('holder')} error={errors.holder} />
          <TextField label="Bank name" required placeholder="e.g. HDFC Bank" value={data.bankName} onChange={set('bankName')} error={errors.bankName} />
        </div>
        <TextField label="Branch and address" required placeholder="Branch name, full address" value={data.branch} onChange={set('branch')} error={errors.branch} />
        <div className="grid grid--2">
          <TextField label="Account number" required placeholder="Enter account number" value={data.accountNumber} onChange={set('accountNumber')} error={errors.accountNumber} inputMode="numeric" />
          <TextField label="Confirm account number" required placeholder="Re-enter account number" value={data.confirmAccountNumber} onChange={set('confirmAccountNumber')} error={errors.confirmAccountNumber} inputMode="numeric" />
          <SelectField label="Account type" required placeholder="Select type" options={ACCOUNT_TYPES} value={data.accountType} onChange={set('accountType')} error={errors.accountType} />
          <TextField label="IFSC code" required placeholder="HDFC0001234" value={data.ifsc} onChange={set('ifsc')} error={errors.ifsc} maxLength={11} />
          <TextField label="MICR code" placeholder="110240001" value={data.micr} onChange={set('micr')} maxLength={9} />
        </div>
        <div className="grid grid--2">
          <UploadField label="Cancelled cheque" required hint="PDF, JPG or PNG · Max 5 MB" {...file('cancelledCheque')} />
          <UploadField label="Bank statement — last 6 months" hint="PDF · Max 10 MB" {...file('statement')} />
        </div>
      </Section>

      <Section title="Security cheque" sub="A security cheque is mandatory for every dealer at registration.">
        <div className="grid grid--3">
          <TextField label="Cheque number" required placeholder="6-digit cheque number" value={data.chequeNumber} onChange={set('chequeNumber')} error={errors.chequeNumber} maxLength={6} inputMode="numeric" />
          <TextField label="Bank and branch" required placeholder="Bank name, branch" value={data.chequeBank} onChange={set('chequeBank')} error={errors.chequeBank} />
          <SelectField label="Drawn on account" required placeholder="Select account" options={data.accountNumber ? [`Registered bank account (${data.accountNumber.slice(-4).padStart(8, 'X')})`] : []} value={data.chequeAccount} onChange={set('chequeAccount')} error={errors.chequeAccount} />
        </div>
        <UploadField label="Scan of security cheque" required hint="PDF, JPG or PNG · Max 5 MB" {...file('chequeScan')} />
      </Section>

      <Section title="Payment terms">
        <div className="terms">
          <ul>
            {TERMS.map((t) => (
              <li key={t}>
                <Icon name="checkmark-circle-2" size={16} /> {t}
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  )
}
