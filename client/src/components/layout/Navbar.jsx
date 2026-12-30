import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn'
import { Button } from '../ui'

const publicLinks = [
  { to: '/problems', label: 'Problems' },
]

function navLinkClasses({ isActive }) {
  return cn(
    'px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors duration-150',
    isActive
      ? 'text-text bg-surface-elevated'
      : 'text-text-muted hover:text-text hover:bg-surface-elevated/60',
  )
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMobile = () => setMobileOpen(false)

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            to="/"
            onClick={closeMobile}
            className="flex items-center gap-2.5 shrink-0 rounded-md focus-visible:outline-offset-4"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-md bg-accent/15 border border-accent/35 text-accent font-mono text-sm font-bold"
              aria-hidden="true"
            >
              C
            </span>
            <span className="text-sm font-semibold tracking-tight text-text">
              Crucible
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {publicLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClasses}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/login">
            <Button variant="ghost" size="sm">
              Log in
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="primary" size="sm">
              Register
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-text-muted hover:text-text hover:bg-surface-elevated transition-colors cursor-pointer"
        >
          {mobileOpen ? (
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 5A.75.75 0 012.75 9h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 9.75zm0 5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden border-t border-border bg-surface px-4 py-3 space-y-3"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {publicLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMobile}
                className={navLinkClasses}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <Link to="/login" onClick={closeMobile} className="flex-1">
              <Button variant="secondary" size="sm" className="w-full">
                Log in
              </Button>
            </Link>
            <Link to="/register" onClick={closeMobile} className="flex-1">
              <Button variant="primary" size="sm" className="w-full">
                Register
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
