import { Navigate, useLocation } from 'react-router-dom'
import PublicHeader from '../../components/PublicHeader'
import Footer from '../../components/Footer'
import Button from '../../components/Button'
import Icon from '../../components/Icon'

const NEXT = [
  'KYC, GST and bank verification — within 2 working days.',
  'Credit background check and security cheque verification.',
  'Our representative will call you & help you in setup your account.',
]

export default function Submitted() {
  const { state } = useLocation()
  if (!state?.applicationId) return <Navigate to="/" replace />
  return (
    <div className="page-shell">
      <PublicHeader />
      <main className="submitted">
        <div className="submitted__card card">
          <span className="submitted__check">
            <Icon name="checkmark" size={26} />
          </span>
          <h1>Application submitted</h1>
          <p>
            Thanks, {state.name}. We’ve received your partner application and sent a confirmation to {state.email}
          </p>
          <span className="submitted__id">Application ID: {state.applicationId}</span>

          <section className="submitted__next">
            <h2>What happens next</h2>
            <ol>
              {NEXT.map((t, i) => (
                <li key={t}>
                  <span>{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
          </section>
          <Button to="/" variant="ghost">
            Back to home
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
