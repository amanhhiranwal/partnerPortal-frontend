import { Outlet } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import Footer from '../components/Footer'

export default function AppLayout() {
  return (
    <div className="page-shell">
      <AppHeader />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
