import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAuth } from './auth/AuthContext'
import AppLayout from './layouts/AppLayout'
import Welcome from './pages/Welcome'
import SignIn from './pages/SignIn'
import Dashboard from './pages/Dashboard'
import Register from './pages/register/Register'
import Submitted from './pages/register/Submitted'
import ComingSoon from './pages/ComingSoon'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/forgot-password" element={<ComingSoon title="Forgot password" public />} />
        <Route path="/privacy" element={<ComingSoon title="Privacy" public />} />
        <Route path="/terms" element={<ComingSoon title="Terms of Use" public />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/submitted" element={<Submitted />} />

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
