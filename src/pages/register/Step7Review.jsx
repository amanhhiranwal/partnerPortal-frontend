import { TextField, SelectField, Checkbox, UploadField } from '../../components/Field'
import Icon from '../../components/Icon'
import { DESIGNATIONS } from './options'

const Row = ({ k, v }) => (
  <div className="summary__row">
    <dt>{k}</dt>
    <dd>{v || '—'}</dd>
  </div>
)

function Block({ step, title, onEdit, children }) {
  return (
    <section className="summary">
      <header>
        <h3>{title}</h3>
        <span className="badge badge--gray">Step {step}</span>
        <span className="badge badge--green">Complete</span>
        <button type="button" className="link-btn summary__edit" onClick={() => onEdit(step)}>
          <Icon name="edit" size={14} /> Edit
        </button>
      </header>
      {children}
    </section>
  )
}

const mask = (v, keep = 4) => (v ? `XXXX XXXX ${String(v).slice(-keep)}` : '')

export default function Step7Review({ form, setDeclaration, goTo, errors }) {
  const { account: a, business: b, people, bank, profile: p, references: r, declaration: d } = form
  const set = (k) => (e) => setDeclaration((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  return (
    <>
      <header className="review-head">
        <h2>Summary</h2>
        <p>Everything you entered, exactly as it will be submitted. Use Edit to change any section.</p>
      </header>

      <Block step={1} title="Region, representative & account" onEdit={goTo}>
        <dl className="summary__grid">
          <Row k="Country" v={a.country} />
          <Row k="State" v={a.state} />
          <Row k="City / District" v={a.city} />
          <Row k="Partner type" v={a.partnerType} />
          <Row k="Name" v={`${a.firstName} ${a.lastName}`.trim()} />
          <Row k="Designation" v={a.designation} />
          <Row k="Work email" v={a.email} />
          <Row k="Mobile number" v={a.mobile && `${a.countryCode || '+91'} ${a.mobile}`} />
        </dl>
      </Block>

      <Block step={2} title="Business details" onEdit={goTo}>
        <dl className="summary__grid">
          <Row k="Legal name of firm" v={b.legalName} />
          <Row k="Trade name" v={b.tradeName} />
          <Row k="Business entity type" v={b.entityType} />
          <Row k="Year of establishment" v={b.yearEstablished} />
          <Row k="GSTIN" v={b.gstin} />
          <Row k="Firm PAN" v={b.pan} />
          <Row k="Registered office" v={[b.address, b.city, b.district, b.state, b.pin].filter(Boolean).join(', ')} />
          <Row k="Godown / warehouse" v={b.godownSame ? 'Same as registered office' : b.godownAddress} />
          <Row k="Premises" v={b.premises} />
          <Row k="Office phone" v={b.officePhone && `${b.officePhoneCode || '+91'} ${b.officePhone}`} />
          <Row k="Email ID" v={b.officeEmail} />
          <Row k="Website" v={b.website} />
          <Row k="Contact person" v={[b.contactPerson, b.contactDesignation, b.contactMobile && `${b.contactMobileCode || '+91'} ${b.contactMobile}`].filter(Boolean).join(' · ')} />
        </dl>
      </Block>

      <Block step={3} title="Proprietor / partners / directors" onEdit={goTo}>
        {people.map((pp, i) => (
          <div key={i} className="summary__person">
            <h4>
              Person {i + 1} · {pp.designation}
            </h4>
            <dl className="summary__grid">
              <Row k="Full name" v={pp.fullName} />
              <Row k="PAN" v={pp.pan} />
              <Row k="Aadhaar" v={mask(pp.aadhaar)} />
              <Row k="Mobile" v={pp.mobile && `${pp.mobileCode || '+91'} ${pp.mobile}`} />
              <Row k="Email" v={pp.email} />
              <Row k="Residential address" v={pp.address} />
              <Row k="Documents" v={[pp.panCard, pp.aadhaarCard, pp.photo, pp.signature].filter(Boolean).join(', ')} />
            </dl>
          </div>
        ))}
      </Block>

      <Block step={4} title="Bank details & security cheque" onEdit={goTo}>
        <dl className="summary__grid">
          <Row k="Account holder name" v={bank.holder} />
          <Row k="Bank name" v={bank.bankName} />
          <Row k="Branch and address" v={bank.branch} />
          <Row k="Account number" v={bank.accountNumber && `XXXX ${bank.accountNumber.slice(-4)}`} />
          <Row k="Account type" v={bank.accountType} />
          <Row k="IFSC code" v={bank.ifsc} />
          <Row k="MICR code" v={bank.micr} />
          <Row k="Bank documents" v={[bank.cancelledCheque, bank.statement].filter(Boolean).join(', ')} />
          <Row k="Cheque number" v={bank.chequeNumber} />
          <Row k="Bank and branch" v={bank.chequeBank} />
          <Row k="Drawn on account" v={bank.chequeAccount} />
          <Row k="Cheque scan" v={bank.chequeScan} />
        </dl>
      </Block>

      <Block step={5} title="Business profile & financials" onEdit={goTo}>
        <dl className="summary__grid">
          <Row k="Nature of business" v={p.natureOfBusiness} />
          <Row k="Company" v={p.company} />
          <Row k="Product lines" v={p.productLines.join(', ')} />
          <Row k="Other brands handled" v={p.otherBrands} />
          <Row k="Areas / towns covered" v={p.areas} />
          <Row k="Retailers / sub-dealers served" v={p.retailers} />
          <Row k="Staff strength" v={p.staff} />
          <Row k="Godown area" v={p.godownArea && `${p.godownArea} sq. ft.`} />
          <Row k="Expected monthly purchase" v={p.monthlyPurchase} />
        </dl>
        <table className="summary__table">
          <thead>
            <tr><th>Financial year</th><th>Turnover</th><th>Net profit</th><th>Net worth</th></tr>
          </thead>
          <tbody>
            {p.financials.map((f) => (
              <tr key={f.year}><td>{f.year}</td><td>{f.turnover || '—'}</td><td>{f.profit || '—'}</td><td>{f.networth || '—'}</td></tr>
            ))}
          </tbody>
        </table>
      </Block>

      <Block step={6} title="Trade references" onEdit={goTo}>
        {[['Suppliers', r.suppliers], ['Customers', r.customers]].map(([label, rows]) => (
          <div key={label}>
            <h4 className="summary__sub">{label}</h4>
            <table className="summary__table">
              <thead>
                <tr><th>Name</th><th>Contact person</th><th>Contact no.</th><th>Address</th><th>Annual business (₹ L)</th></tr>
              </thead>
              <tbody>
                {rows.map((x, i) => (
                  <tr key={i}><td>{x.name || '—'}</td><td>{x.contact || '—'}</td><td>{x.phone || '—'}</td><td>{x.address || '—'}</td><td>{x.annual || '—'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </Block>

      <section className="declaration">
        <h2>Dealer / distributor declaration</h2>
        <p>
          I/We declare that the information and documents provided are true, complete and correct. I/We agree to buy against advance payment and to submit a
          security cheque. I/We understand credit may be offered only under the company’s credit policy, and I/We consent to a third-party credit background
          check. I/We will inform the company in writing of any change in ownership, constitution, address, GST or bank details within 15 days. The company may
          verify these details and reject or end this registration if any information is found false.
        </p>
        <div className="grid grid--2">
          <TextField label="Name of authorised signatory" required placeholder="Full name" value={d.signatory} onChange={set('signatory')} error={errors.signatory} />
          <SelectField label="Designation" required placeholder="Select designation" options={DESIGNATIONS} value={d.designation} onChange={set('designation')} error={errors.declDesignation} />
          <TextField label="Place" required placeholder="City" value={d.place} onChange={set('place')} error={errors.place} />
          <TextField label="Date" required value={d.date} onChange={set('date')} readOnly />
        </div>
        <UploadField label="Signature of authorised signatory" required hint="JPG or PNG · on white background" value={d.signature} onChange={(f) => setDeclaration((x) => ({ ...x, signature: f?.name ?? '' }))} />
        <Checkbox checked={d.accepted} onChange={set('accepted')}>
          I/We have read and accept the declaration above, the payment terms and the credit policy.
        </Checkbox>
        {errors.accepted && <p className="field__error">{errors.accepted}</p>}
      </section>
    </>
  )
}
