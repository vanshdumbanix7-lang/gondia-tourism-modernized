import { Navigate, useLocation } from 'react-router-dom'
import { isAdmin, isAuthenticated } from '../utils/auth.js'

export default function AdminRoute({ children }) {
  const location = useLocation()

  if (!isAuthenticated()) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />
  }

  if (!isAdmin()) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
