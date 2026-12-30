import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { normalizeApiError } from '../services'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorAlert,
  Input,
} from '../components/ui'

export default function LoginPage() {
  const { isAuthenticated, login, authNotice, clearAuthNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fromLocation = location.state?.from
  const redirectTo = fromLocation
    ? `${fromLocation.pathname}${fromLocation.search || ''}${fromLocation.hash || ''}`
    : '/problems'
  const infoMessage = location.state?.notice || authNotice

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const validate = () => {
    const errors = {}
    if (!username.trim()) {
      errors.username = 'Username is required.'
    }
    if (!password) {
      errors.password = 'Password is required.'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    clearAuthNotice()

    if (!validate()) return

    setSubmitting(true)
    try {
      await login({ username: username.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const normalized = normalizeApiError(error, 'Unable to log in. Please try again.')
      setServerError(normalized.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8.5rem)] max-w-md items-center px-4 py-12 sm:px-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Log in to Crucible</CardTitle>
          <CardDescription>
            Sign in with your username and password to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {infoMessage && (
            <div
              role="status"
              className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
            >
              {infoMessage}
            </div>
          )}

          {serverError && (
            <ErrorAlert
              title="Sign in failed"
              message={serverError}
              onDismiss={() => setServerError('')}
            />
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Username"
              name="username"
              autoComplete="username"
              placeholder="your_username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({ ...prev, username: '' }))
                }
              }}
              error={fieldErrors.username}
              required
            />

            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: '' }))
                }
              }}
              error={fieldErrors.password}
              required
            />

            <Button type="submit" loading={submitting} className="w-full">
              {submitting ? 'Signing in...' : 'Log in'}
            </Button>
          </form>

          <p className="text-center text-xs text-text-muted pt-1">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-accent hover:text-accent-hover transition-colors"
            >
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
