import { Link, useLocation } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import Footer from '../components/Footer'

/** Placeholder for screens that exist in the Figma file but are not built yet. */
export default function ComingSoon({ title, public: isPublic }) {
  const { pathname } = useLocation()
  const name = title || pathname.split('/').filter(Boolean).slice(1).join(' / ').replace(/-/g, ' ')
  const body = (
    <div className="container coming-soon">
      <h1 style={{ textTransform: 'capitalize' }}>{name || 'Coming soon'}</h1>
      <p>This screen is not built yet.</p>
      <Link to={isPublic ? '/' : '/app'}>← Back</Link>
    </div>
  )
  if (isPublic) {
    return (
      <div className="page-shell">
        <PublicHeader />
        <main className="app-main">{body}</main>
        <Footer />
      </div>
    )
  }
  return body
}
