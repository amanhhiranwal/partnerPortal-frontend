import { Link } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import Footer from '../components/Footer'
import Button from '../components/Button'
import Icon from '../components/Icon'

export default function Welcome() {
  return (
    <div className="page-shell">
      <PublicHeader />
      <main className="welcome">
        <section className="welcome__hero">
          <div className="container container--narrow">
            <p className="eyebrow welcome__eyebrow">Synergy Global · Partner Portal</p>
            <h1 className="welcome__title">One gateway for every Synergy partner</h1>
            <p className="welcome__sub">
              Access product specifications, pricing, orders, training and marketing tools for Synergy Global and Synergy Power — all in
              one place.
            </p>

            <div className="welcome__cards">
              <article className="card welcome__card">
                <span className="chip-icon">
                  <Icon name="person" size={20} />
                </span>
                <h2>My company is a Synergy partner</h2>
                <p>Sign in to view prices, track orders, download spec sheets and access partner training.</p>
                <div className="welcome__actions">
                  <Button to="/sign-in">Sign in</Button>
                  <Link className="text-link--underline" to="/forgot-password">
                    Forgot Password ?
                  </Link>
                </div>
              </article>

              <article className="card welcome__card">
                <span className="chip-icon">
                  <Icon name="briefcase" size={20} />
                </span>
                <h2>Want to become a Synergy partner</h2>
                <p>Register your distributorship or dealership in a few simple steps.</p>
                <div className="welcome__actions">
                  <Button to="/register">Register new company</Button>
                  <Link className="text-link--underline" to="/register">
                    Learn more
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="welcome__why">
          <div className="container container--narrow">
            <h2>Why partner with Synergy</h2>
            <div className="welcome__benefits">
              <div>
                <Icon name="file-text" size={20} className="welcome__benefit-icon" />
                <h3>Specs &amp; pricing on demand</h3>
                <p>Download the latest product specification PDFs and partner price lists anytime.</p>
              </div>
              <div>
                <Icon name="trending-up" size={20} className="welcome__benefit-icon" />
                <h3>Grow with support</h3>
                <p>Training, marketing kits and a dedicated partner manager for your region.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
