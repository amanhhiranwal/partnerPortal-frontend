import { TextField, SelectField, Checkbox, UploadField } from '../../components/Field'
import { Section } from './SectionHeader'
import { NATURE_OF_BUSINESS, RETAILER_RANGES, STAFF_RANGES, MONTHLY_PURCHASE, COMPANIES, PRODUCT_LINES } from './options'

export default function Step5Profile({ data, setData, errors }) {
  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.value }))
  const lines = PRODUCT_LINES[data.company] ?? []

  function chooseCompany(e) {
    const company = e.target.value
    // All product lines are ticked by default when a company is chosen.
    setData((d) => ({ ...d, company, productLines: [...(PRODUCT_LINES[company] ?? [])] }))
  }
  const toggleLine = (line) =>
    setData((d) => ({
      ...d,
      productLines: d.productLines.includes(line) ? d.productLines.filter((l) => l !== line) : [...d.productLines, line],
    }))
  const setFin = (i, k) => (e) =>
    setData((d) => ({ ...d, financials: d.financials.map((row, idx) => (idx === i ? { ...row, [k]: e.target.value } : row)) }))

  return (
    <>
      <Section title="Business profile">
        <div className="grid grid--3">
          <SelectField label="Nature of business" required placeholder="Select nature of business" options={NATURE_OF_BUSINESS} value={data.natureOfBusiness} onChange={set('natureOfBusiness')} error={errors.natureOfBusiness} />
          <SelectField label="Number of retailers / sub-dealers served" required placeholder="Select range" options={RETAILER_RANGES} value={data.retailers} onChange={set('retailers')} error={errors.retailers} />
          <TextField label="Other brands / principals handled" placeholder="e.g. Samsung, Luminous" value={data.otherBrands} onChange={set('otherBrands')} />
          <TextField label="Areas / Towns covered" required placeholder="e.g. Noida, Ghaziabad, Meerut" value={data.areas} onChange={set('areas')} error={errors.areas} />
          <SelectField label="Staff strength" required placeholder="Select range" options={STAFF_RANGES} value={data.staff} onChange={set('staff')} error={errors.staff} />
          <TextField label="Godown area (sq. ft.)" placeholder="e.g. 2,500" value={data.godownArea} onChange={set('godownArea')} inputMode="numeric" />
        </div>
        <SelectField className="field--third" label="Expected monthly purchase from us (₹)" required placeholder="Select range" options={MONTHLY_PURCHASE} value={data.monthlyPurchase} onChange={set('monthlyPurchase')} error={errors.monthlyPurchase} />
      </Section>

      <Section
        title="Products of interest"
        sub="Choose the company you want to partner with. Its product lines appear below, all ticked by default — untick any you don’t deal in."
      >
        <SelectField className="field--third" label="Company" required placeholder="Select company" options={COMPANIES} value={data.company} onChange={chooseCompany} error={errors.company} />
        <div className="lines">
          <h3>Product lines</h3>
          {lines.length === 0 ? (
            <div className="lines__empty">
              <strong>Select a company first</strong>
              <p>Choose a company to see its product lines.</p>
            </div>
          ) : (
            <div className="grid grid--3">
              {lines.map((l) => (
                <Checkbox key={l} checked={data.productLines.includes(l)} onChange={() => toggleLine(l)}>
                  {l}
                </Checkbox>
              ))}
            </div>
          )}
        </div>
      </Section>

      <Section title="Turnover & net worth — last 4 years" sub="From your audited balance sheets. All amounts in ₹ lakh.">
        <div className="fin-table" role="table">
          <div className="fin-table__row fin-table__row--head" role="row">
            <span>Financial year</span>
            <span>Turnover (₹ lakh)</span>
            <span>Net profit (₹ lakh)</span>
            <span>Net worth (₹ lakh)</span>
          </div>
          {data.financials.map((row, i) => (
            <div className="fin-table__row" role="row" key={row.year}>
              <span className="fin-table__year">{row.year}</span>
              <TextField placeholder="0.00" inputMode="decimal" value={row.turnover} onChange={setFin(i, 'turnover')} aria-label={`${row.year} turnover`} />
              <TextField placeholder="0.00" inputMode="decimal" value={row.profit} onChange={setFin(i, 'profit')} aria-label={`${row.year} net profit`} />
              <TextField placeholder="0.00" inputMode="decimal" value={row.networth} onChange={setFin(i, 'networth')} aria-label={`${row.year} net worth`} />
            </div>
          ))}
        </div>
        <UploadField label="Audited balance sheets — last 4 years" hint="PDF · one file per year · Max 10 MB each" value={data.balanceSheets} onChange={(f) => setData((d) => ({ ...d, balanceSheets: f?.name ?? '' }))} />
      </Section>
    </>
  )
}
