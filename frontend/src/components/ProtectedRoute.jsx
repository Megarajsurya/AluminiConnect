import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getDashboardPathForRole } from '../utils/roles.js'

export function ProtectedRoute({ allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="loading-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <span>Verifying your session...</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />
  }

  return <Outlet />
}

export function PublicOnlyRoute() {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return (
      <div className="loading-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <span>Loading...</span>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />
  }

  return <Outlet />
}
