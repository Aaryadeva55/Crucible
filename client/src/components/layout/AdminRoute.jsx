import { Link, Navigate, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { Button, Card, CardContent } from '../ui'

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-rose-400">
              403 Forbidden
            </p>
            <h1 className="text-xl font-semibold text-text">
              Administrator access required
            </h1>
            <p className="text-sm text-text-muted">
              You do not have permission to view this page.
            </p>
            <div className="pt-2 flex items-center justify-center gap-2">
              <Link to="/problems">
                <Button variant="secondary" size="sm">
                  Back to Problems
                </Button>
              </Link>
              <Link to="/">
                <Button variant="ghost" size="sm">
                  Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return children
}
