import { useRef, useState } from 'react'
import { TextField, TextArea, SelectField, Checkbox, UploadField, PhoneField } from '../../components/Field'
import { api } from '../../api/client'
import { Section } from './SectionHeader'
import { COUNTRY_CODES, STATES, ENTITY_TYPES, ESTABLISHMENT_YEARS, PREMISES, DESIGNATIONS } from './options'

export default function Step2Business({ data, setData, errors }) {
  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const [pinHint, setPinHint] = useState('')
  const pinReqRef = useRef(0)

  async function onPinChange(e) {
    const pin = e.target.value.replace(/\D/g, '').slice(0, 6)
    setData((d) => ({ ...d, pin }))
    const reqId = ++pinReqRef.current
    if (pin.length < 6) {
      setPinHint('')
      return
    }
    setPinHint('Fetching city, district & state…')
    try {
      const res = await api.lookupPincode(pin)
      if (pinReqRef.current !== reqId) return
      setData((d) => ({
        ...d,
        city: res.city || d.city,
        district: res.district || d.district,
        state: STATES.includes(res.state) ? res.state : d.state,
      }))
      setPinHint('City, district & state filled automatically')
    } catch (err) {
      if (pinReqRef.current !== reqId) return
      setPinHint(err.status === 404 ? 'PIN code not found — please fill manually' : 'Could not fetch PIN details — please fill manually')
    }
  }

  return (
    <>
      <Section title="Firm details">
        <div className="grid grid--2">
          <TextField label="GSTIN" required placeholder="09ABCDE1234F1Z5" value={data.gstin} onChange={set('gstin')} error={errors.gstin} maxLength={15} />
          <TextField label="Firm PAN" required placeholder="ABCDE1234F" value={data.pan} onChange={set('pan')} error={errors.pan} maxLength={10} />
          <SelectField label="Business Entity Type" required placeholder="Select Business Type" options={ENTITY_TYPES} value={data.entityType} onChange={set('entityType')} error={errors.entityType} />
          <SelectField label="Year of establishment" required placeholder="Select year" options={ESTABLISHMENT_YEARS} value={data.yearEstablished} onChange={set('yearEstablished')} error={errors.yearEstablished} />
          <TextField label="Legal name of firm" required placeholder="As per PAN / GST" value={data.legalName} onChange={set('legalName')} error={errors.legalName} />
          <TextField label="Trade name" placeholder="If different from legal name" value={data.tradeName} onChange={set('tradeName')} />
        </div>
      </Section>

      <Section title="Registered office">
        <div className="grid grid--4">
          <TextField label="PIN code" required placeholder="Enter Pincode" value={data.pin} onChange={onPinChange} error={errors.pin} hint={pinHint} maxLength={6} inputMode="numeric" />
          <TextField label="City" required placeholder="Enter city" value={data.city} onChange={set('city')} error={errors.city} />
          <TextField label="District" required placeholder="Enter district" value={data.district} onChange={set('district')} error={errors.district} />
          <SelectField label="State" required placeholder="Select state" options={STATES} value={data.state} onChange={set('state')} error={errors.state} />
        </div>
        <TextArea label="Registered office address" required placeholder="Building, street, area" value={data.address} onChange={set('address')} error={errors.address} />
      </Section>

      <Section title="Godown / warehouse">
        <Checkbox checked={data.godownSame} onChange={set('godownSame')}>
          Same as registered office address
        </Checkbox>
        {!data.godownSame && (
          <TextArea label="Godown / warehouse address" required placeholder="Building, street, area, city, PIN" value={data.godownAddress} onChange={set('godownAddress')} error={errors.godownAddress} />
        )}
        <div className="grid grid--2">
          <SelectField label="Premises" placeholder="Select premises" options={PREMISES} value={data.premises} onChange={set('premises')} />
          <UploadField label="Rent agreement" hint="Required if premises are rented · PDF · Max 5 MB" value={data.rentAgreement} onChange={(f) => setData((d) => ({ ...d, rentAgreement: f?.name ?? '' }))} />
        </div>
      </Section>

      <Section title="Contact details">
        <div className="grid grid--3">
          <PhoneField
            label="Office phone"
            required
            countryCode={data.officePhoneCode || '+91'}
            onCountryCodeChange={(code) => setData((d) => ({ ...d, officePhoneCode: code }))}
            countryOptions={COUNTRY_CODES}
            placeholder="0120 4567890"
            value={data.officePhone}
            onChange={set('officePhone')}
            error={errors.officePhone}
          />
          <TextField label="Email ID" required type="email" placeholder="accounts@company.com" value={data.officeEmail} onChange={set('officeEmail')} error={errors.officeEmail} />
          <TextField label="Website" placeholder="www.company.com" value={data.website} onChange={set('website')} />
          <TextField label="Contact person" required placeholder="Full name" value={data.contactPerson} onChange={set('contactPerson')} error={errors.contactPerson} />
          <SelectField label="Contact designation" required placeholder="Select designation" options={DESIGNATIONS} value={data.contactDesignation} onChange={set('contactDesignation')} error={errors.contactDesignation} />
          <PhoneField
            label="Contact person mobile"
            required
            countryCode={data.contactMobileCode || '+91'}
            onCountryCodeChange={(code) => setData((d) => ({ ...d, contactMobileCode: code }))}
            countryOptions={COUNTRY_CODES}
            value={data.contactMobile}
            onChange={set('contactMobile')}
            error={errors.contactMobile}
          />
        </div>
      </Section>
    </>
  )
}
