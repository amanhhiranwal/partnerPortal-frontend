import { TextField, TextArea, SelectField, UploadField, PhoneField } from '../../components/Field'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import { Section } from './SectionHeader'
import { COUNTRY_CODES, DESIGNATIONS, emptyPerson } from './options'

export default function Step3People({ data, setData, errors }) {
  const update = (i, patch) => setData((list) => list.map((p, idx) => (idx === i ? { ...p, ...patch } : p)))
  const bind = (i, k) => ({ value: data[i][k], onChange: (e) => update(i, { [k]: e.target.value }) })
  const file = (i, k) => ({ value: data[i][k], onChange: (f) => update(i, { [k]: f?.name ?? '' }) })

  return (
    <Section title="People in the business" sub="Attach PAN, Aadhaar and a photograph for each person.">
      <div className="note">
        <Icon name="info" size={18} />
        <p>For a proprietorship, the proprietor’s PAN and Aadhaar are mandatory. Add every partner or director using “Add another”.</p>
      </div>

      {data.map((_, i) => (
        <article className="person-card" key={i}>
          <header>
            <span className="form-section__num">{i + 1}</span>
            <h3>Proprietor / Partner / Director</h3>
            {data.length > 1 && (
              <button type="button" className="link-btn person-card__remove" onClick={() => setData((l) => l.filter((_, idx) => idx !== i))}>
                <Icon name="trash-2" size={16} /> Remove
              </button>
            )}
          </header>
          <div className="grid grid--2">
            <TextField label="Full name" required placeholder="As per PAN" {...bind(i, 'fullName')} error={errors[`${i}.fullName`]} />
            <SelectField label="Designation" required placeholder="Select designation" options={DESIGNATIONS} {...bind(i, 'designation')} error={errors[`${i}.designation`]} />
            <TextField label="PAN" required placeholder="ABCDE1234F" maxLength={10} {...bind(i, 'pan')} error={errors[`${i}.pan`]} />
            <TextField label="Aadhaar number" required placeholder="XXXX XXXX XXXX" maxLength={14} {...bind(i, 'aadhaar')} error={errors[`${i}.aadhaar`]} />
            <PhoneField
              label="Mobile number"
              required
              countryCode={data[i].mobileCode || '+91'}
              onCountryCodeChange={(code) => update(i, { mobileCode: code })}
              countryOptions={COUNTRY_CODES}
              {...bind(i, 'mobile')}
              error={errors[`${i}.mobile`]}
            />
            <TextField label="Email" required type="email" placeholder="name@company.com" {...bind(i, 'email')} error={errors[`${i}.email`]} />
          </div>
          <TextArea label="Residential address" required placeholder="House no., street, city, state, PIN" {...bind(i, 'address')} error={errors[`${i}.address`]} />
          <div className="grid grid--4">
            <UploadField label="PAN card" required hint="PDF, JPG or PNG · Max 5 MB" {...file(i, 'panCard')} />
            <UploadField label="Aadhaar (front & back)" required hint="PDF, JPG or PNG · Max 5 MB" {...file(i, 'aadhaarCard')} />
            <UploadField label="Photograph" required hint="JPG or PNG · passport size · Max 2 MB" {...file(i, 'photo')} />
            <UploadField label="Specimen signature" required hint="For bank validation · JPG or PNG" {...file(i, 'signature')} />
          </div>
        </article>
      ))}

      <Button variant="ghost" onClick={() => setData((l) => [...l, emptyPerson()])}>
        <Icon name="plus" size={18} /> Add another director / partner
      </Button>
    </Section>
  )
}
