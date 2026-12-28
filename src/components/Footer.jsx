import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <nav className="footer__links" aria-label="Legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms of Use</Link>
        </nav>
        <p>© 2026 Synergy Global. All rights reserved.</p>
      </div>
    </footer>
  )
}
