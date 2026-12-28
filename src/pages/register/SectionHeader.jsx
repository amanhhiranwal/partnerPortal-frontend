export function NumberedSection({ n, title, sub, children }) {
  return (
    <section className="form-section">
      <header className="form-section__head">
        <span className="form-section__num">{n}</span>
        <div>
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
      </header>
      {children}
    </section>
  )
}

export function Section({ title, sub, children }) {
  return (
    <section className="form-section">
      <header className="form-section__head form-section__head--plain">
        <div>
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
      </header>
      {children}
    </section>
  )
}
