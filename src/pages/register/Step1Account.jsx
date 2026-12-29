import { useEffect, useState } from 'react'
import { TextField, SelectField } from '../../components/Field'
import { NumberedSection } from './SectionHeader'
import { COUNTRIES, STATES, PARTNER_TYPES, DESIGNATIONS } from './options'
import { api } from '../../api/client'

export default function Step1Account({ data, setData, errors, lockEmail = false }) {
  const [reps, setReps] = useState([])
  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.value }))

  useEffect(() => {
    api.representatives(data.state).then(setReps).catch(() => setReps([]))
  }, [data.state])

  const rep = reps.find((r) => String(r.id) === String(data.representativeId))

  return (
    <>
      <NumberedSection n={1} title="Your region" sub="We assign partners by state. Pick your region first, then your state.">
        <div className="grid grid--3">
          <SelectField label="Country" required placeholder="Select Country" options={COUNTRIES} value={data.country} onChange={set('country')} error={errors.country} />
          <SelectField label="State" required placeholder="Select state" options={STATES} value={data.state} onChange={set('state')} error={errors.state} />
          <TextField label="City / District" required placeholder="Enter city or district" value={data.city} onChange={set('city')} error={errors.city} />
        </div>
      </NumberedSection>

      <NumberedSection
        n={2}
        title="Your Synergy representative"
        sub="Choose the representative who has been in contact with you, or let us auto-assign one for you."
      >
        <SelectField
          label="Representative"
          placeholder="Select representative"
          options={reps.map((r) => ({ value: r.id, label: `${r.code} – ${r.name}` }))}
          value={data.representativeId}
          onChange={set('representativeId')}
        />
        {rep && (
          <div className="rep-card">
            <span className="rep-card__avatar">{rep.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}</span>
            <div>
              <strong>
                {rep.name} · {rep.code}
              </strong>
              <p>
                {rep.role} · {rep.territory}
              </p>
            </div>
          </div>
        )}
      </NumberedSection>

      <NumberedSection n={3} title="Your account" sub="The person who will own this login. Use your work email — we’ll send verification and updates here.">
        <div className="grid grid--2">
          <SelectField label="Partner type" required placeholder="Select partner type" options={PARTNER_TYPES} value={data.partnerType} onChange={set('partnerType')} error={errors.partnerType} />
          <SelectField label="Your designation" required placeholder="Select designation" options={DESIGNATIONS} value={data.designation} onChange={set('designation')} error={errors.designation} />
          <TextField label="First name" required placeholder="Enter first name" value={data.firstName} onChange={set('firstName')} error={errors.firstName} />
          <TextField label="Last name" required placeholder="Enter last name" value={data.lastName} onChange={set('lastName')} error={errors.lastName} />
          <TextField label="Work email" required type="email" placeholder="name@company.com" value={data.email} onChange={set('email')} error={errors.email} readOnly={lockEmail} hint={lockEmail ? 'Verified via Google Sign-In' : undefined} />
          <TextField label="Mobile number" required prefix="🇮🇳 +91" placeholder="98765 43210" value={data.mobile} onChange={set('mobile')} error={errors.mobile} inputMode="tel" />
          <TextField label="Create password" required type="password" placeholder="Min. 8 characters" value={data.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
          <TextField label="Confirm password" required type="password" placeholder="Re-enter password" value={data.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" />
        </div>
      </NumberedSection>
    </>
  )
}
