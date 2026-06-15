import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/lib/constants'
import Spinner from '@/components/ui/Spinner'

/** Shows a loading screen while auth state is resolving */
function AuthLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-50 dark:bg-dark-950">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-muted text-sm">Verifying session…</p>
      </div>
    </div>
  )
}

/** Requires authenticated user; redirects to /login otherwise */
export function PrivateRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()
  if (loading) return <AuthLoading />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}

/** Requires specific role(s); redirects to appropriate dashboard otherwise */
export function RoleRoute({ roles }) {
  const { isAuthenticated, loading, role } = useAuth()
  const location = useLocation()

  if (loading) return <AuthLoading />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  if (!roles.includes(role)) {
    const redirect =
      role === ROLES.ADMIN   ? '/admin/dashboard' :
      role === ROLES.POLICE  ? '/police/dashboard' :
                               '/citizen/dashboard'
    return <Navigate to={redirect} replace />
  }
  return <Outlet />
}

/** Redirect logged-in users away from public pages */
export function PublicRoute() {
  const { isAuthenticated, loading, role } = useAuth()
  if (loading) return <AuthLoading />
  if (isAuthenticated) {
    const redirect =
      role === ROLES.ADMIN  ? '/admin/dashboard' :
      role === ROLES.POLICE ? '/police/dashboard' :
                              '/citizen/dashboard'
    return <Navigate to={redirect} replace />
  }
  return <Outlet />
}
