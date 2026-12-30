import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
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

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/problems" replace />
  }

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const errors = {}
    const trimmedUsername = form.username.trim()
    const trimmedEmail = form.email.trim()

    if (!trimmedUsername) {
      errors.username = 'Username is required.'
    } else if (trimmedUsername.length < 3 || trimmedUsername.length > 15) {
      errors.username = 'Username must be between 3 and 15 characters.'
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.'
    }

    if (!form.password) {
      errors.password = 'Password is required.'
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.'
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.'
    } else if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')

    if (!validate()) return

    setSubmitting(true)
    try {
      const result = await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      if (result.autoLoggedIn) {
        navigate('/problems', { replace: true })
      } else {
        navigate('/login', {
          replace: true,
          state: { notice: 'Account created successfully. Please log in.' },
        })
      }
    } catch (error) {
      const normalized = normalizeApiError(
        error,
        'Unable to create account. Please try again.',
      )
      setServerError(normalized.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8.5rem)] max-w-md items-center px-4 py-12 sm:px-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <CardDescription>
            Join Crucible to solve challenges, track stats, and create problems.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {serverError && (
            <ErrorAlert
              title="Registration failed"
              message={serverError}
              onDismiss={() => setServerError('')}
            />
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Username"
              name="username"
              autoComplete="username"
              placeholder="developer"
              hint="3 to 15 characters. Stored in lowercase."
              value={form.username}
              onChange={updateField('username')}
              error={fieldErrors.username}
              required
            />

            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={updateField('email')}
              error={fieldErrors.email}
              required
            />

            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              hint="At least 8 characters."
              value={form.password}
              onChange={updateField('password')}
              error={fieldErrors.password}
              required
            />

            <Input
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={updateField('confirmPassword')}
              error={fieldErrors.confirmPassword}
              required
            />

            <Button type="submit" loading={submitting} className="w-full">
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <p className="text-center text-xs text-text-muted pt-1">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-accent hover:text-accent-hover transition-colors"
            >
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
