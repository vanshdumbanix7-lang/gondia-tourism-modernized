import { Navigate, useLocation } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth.js'

export default function ProtectedRoute({ children }) {
  const location = useLocation()

  if (!isAuthenticated()) {
    // remember where they were headed so we can send them back after login
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />
  }

  return children
}
