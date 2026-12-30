import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

export default function Footer() {
  const { isAuthenticated, user } = useAuth()

  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 py-5 sm:px-6 text-xs text-text-subtle">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-text-muted">Crucible</span>
          <span aria-hidden="true">·</span>
          <span>Forge Better Developers.</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/problems" className="hover:text-text transition-colors">
            Problems
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/submissions" className="hover:text-text transition-colors">
                Submissions
              </Link>
              <Link
                to={`/users/${encodeURIComponent(user.username)}`}
                className="hover:text-text transition-colors"
              >
                Profile
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-text transition-colors">
                Log in
              </Link>
              <Link to="/register" className="hover:text-text transition-colors">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
