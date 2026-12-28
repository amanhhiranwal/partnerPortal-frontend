import { TextField } from '../../components/Field'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import { Section } from './SectionHeader'
import { emptyRef } from './options'

function RefTable({ kind, label, rows, onChange, errors }) {
  const set = (i, k) => (e) => onChange(rows.map((r, idx) => (idx === i ? { ...r, [k]: e.target.value } : r)))
  return (
    <Section title={`${label} references`}>
      <div className="ref-table" role="table">
        <div className="ref-table__row ref-table__row--head" role="row">
          <span>Sr.</span>
          <span>{label} name</span>
          <span>Contact person</span>
          <span>Contact no.</span>
          <span>Address</span>
          <span>Annual business (₹ lakh)</span>
          <span />
        </div>
        {rows.map((r, i) => (
          <div className="ref-table__row" role="row" key={i}>
            <span className="ref-table__sr">{i + 1}</span>
            <TextField placeholder={`${label} name`} value={r.name} onChange={set(i, 'name')} error={errors[`${kind}.${i}.name`]} aria-label={`${label} ${i + 1} name`} />
            <TextField placeholder="Full name" value={r.contact} onChange={set(i, 'contact')} aria-label="Contact person" />
            <TextField placeholder="98765 43210" value={r.phone} onChange={set(i, 'phone')} inputMode="tel" aria-label="Contact number" />
            <TextField placeholder="City, state" value={r.address} onChange={set(i, 'address')} aria-label="Address" />
            <TextField placeholder="0.00" value={r.annual} onChange={set(i, 'annual')} inputMode="decimal" aria-label="Annual business" />
            {rows.length > 2 ? (
              <button type="button" className="icon-btn" aria-label="Remove row" onClick={() => onChange(rows.filter((_, idx) => idx !== i))}>
                <Icon name="trash-2" size={16} />
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
      <div>
        <Button variant="ghost" size="sm" onClick={() => onChange([...rows, emptyRef()])}>
          <Icon name="plus" size={16} /> Add {label.toLowerCase()}
        </Button>
      </div>
    </Section>
  )
}

export default function Step6References({ data, setData, errors }) {
  return (
    <>
      <RefTable kind="suppliers" label="Supplier" rows={data.suppliers} onChange={(rows) => setData((d) => ({ ...d, suppliers: rows }))} errors={errors} />
      <RefTable kind="customers" label="Customer" rows={data.customers} onChange={(rows) => setData((d) => ({ ...d, customers: rows }))} errors={errors} />
      <div className="note">
        <Icon name="info" size={18} />
        <p>We may contact these references as part of the credit background check.</p>
      </div>
    </>
  )
}
