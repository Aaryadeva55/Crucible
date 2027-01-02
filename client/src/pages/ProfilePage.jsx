import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { normalizeApiError, userService } from '../services'
import { formatDate } from '../utils/formatters'
import { cn } from '../utils/cn'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorAlert,
  Spinner,
} from '../components/ui'

const DIFFICULTY_BARS = [
  {
    key: 'easy',
    label: 'Easy',
    textClass: 'text-emerald-300',
    barClass: 'bg-emerald-400',
  },
  {
    key: 'medium',
    label: 'Medium',
    textClass: 'text-amber-300',
    barClass: 'bg-amber-400',
  },
  {
    key: 'hard',
    label: 'Hard',
    textClass: 'text-rose-300',
    barClass: 'bg-rose-400',
  },
]

function StatCard({ label, value, detail }) {
  return (
    <Card>
      <CardContent className="p-5 space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-wider text-text-subtle">
          {label}
        </p>
        <p className="font-mono text-2xl font-semibold tracking-tight text-text">
          {value}
        </p>
        {detail && <p className="text-xs text-text-muted">{detail}</p>}
      </CardContent>
    </Card>
  )
}

export default function ProfilePage() {
  const { username } = useParams()
  const { user: currentUser, isAdmin } = useAuth()

  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState({ status: null, message: '' })

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    setError({ status: null, message: '' })
    try {
      const [profileData, statsData] = await Promise.all([
        userService.getUserProfile(username),
        userService.getUserStats(username),
      ])
      setProfile(profileData)
      setStats(statsData)
    } catch (err) {
      const normalized = normalizeApiError(err, 'Failed to load user profile.')
      setError({ status: normalized.status, message: normalized.message })
      setProfile(null)
      setStats(null)
    } finally {
      setLoading(false)
    }
  }, [username])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const isOwnProfile = Boolean(
    currentUser &&
      profile &&
      currentUser.username.toLowerCase() === profile.username.toLowerCase(),
  )

  if (loading) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-24 gap-3">
        <Spinner size="md" label="Loading profile" />
        <p className="text-sm text-text-muted">Loading profile...</p>
      </div>
    )
  }

  if (error.message) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6 text-center space-y-4">
        {error.status === 404 ? (
          <>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              404 Not Found
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-text">
              User not found
            </h1>
            <p className="text-sm text-text-muted">
              No Crucible account exists with the username{' '}
              <span className="font-mono text-text">{username}</span>.
            </p>
          </>
        ) : (
          <ErrorAlert
            title="Could not load profile"
            message={error.message}
            onRetry={fetchProfile}
          />
        )}
        <div className="pt-2">
          <Link to="/problems">
            <Button variant="secondary" size="sm">
              Back to Problems
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const solved = stats?.problemsSolved || { total: 0, easy: 0, medium: 0, hard: 0 }
  const totalSolved = solved.total || 0
  const hasSubmissions = (stats?.totalSubmissions || 0) > 0

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-accent/15 border border-accent/35 font-mono text-xl font-semibold text-accent uppercase"
              aria-hidden="true"
            >
              {profile.username.charAt(0)}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-text truncate">
                  {profile.username}
                </h1>
                {isOwnProfile && isAdmin && <Badge variant="accent">Admin</Badge>}
                {isOwnProfile && <Badge variant="default">You</Badge>}
              </div>
              <p className="text-sm text-text-muted">
                Member since{' '}
                <span className="text-text">{formatDate(profile.createdAt)}</span>
              </p>
            </div>
          </div>

          {isOwnProfile && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link to="/submissions">
                <Button variant="secondary" size="sm">
                  Submissions
                </Button>
              </Link>
              <Link to="/my-problems">
                <Button variant="secondary" size="sm">
                  My Problems
                </Button>
              </Link>
              <Link to="/problems/new">
                <Button variant="primary" size="sm">
                  Create Problem
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Metrics */}
      <section aria-label="Coding statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Problems Solved"
          value={totalSolved}
          detail="Unique accepted problems"
        />
        <StatCard
          label="Acceptance Rate"
          value={`${stats?.acceptanceRate ?? 0}%`}
          detail="Accepted / total submissions"
        />
        <StatCard
          label="Accepted"
          value={stats?.acceptedSubmissions ?? 0}
          detail="Passing submissions"
        />
        <StatCard
          label="Submissions"
          value={stats?.totalSubmissions ?? 0}
          detail="All attempts"
        />
      </section>

      {/* Difficulty breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Solved by Difficulty</CardTitle>
          <CardDescription>
            Distribution of unique problems solved across difficulty levels.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          {!hasSubmissions ? (
            <EmptyState
              title={
                isOwnProfile
                  ? 'No submissions yet'
                  : `${profile.username} has no submissions yet`
              }
              description={
                isOwnProfile
                  ? 'Solve your first problem to start building your statistics.'
                  : 'Solved problems and difficulty stats will appear once submissions are judged.'
              }
              action={
                isOwnProfile ? (
                  <Link to="/problems">
                    <Button variant="primary" size="sm">
                      Browse Problems
                    </Button>
                  </Link>
                ) : null
              }
              className="py-10"
            />
          ) : (
            <div className="space-y-4">
              {DIFFICULTY_BARS.map(({ key, label, textClass, barClass }) => {
                const count = solved[key] || 0
                const pct =
                  totalSolved > 0 ? Math.round((count / totalSolved) * 100) : 0

                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className={cn('font-medium', textClass)}>{label}</span>
                      <span className="font-mono text-xs text-text-muted">
                        <span className="text-text font-medium">{count}</span> solved
                        {totalSolved > 0 && (
                          <span className="text-text-subtle"> · {pct}%</span>
                        )}
                      </span>
                    </div>
                    <div
                      className="h-2 w-full rounded-full bg-surface-inset border border-border overflow-hidden"
                      role="progressbar"
                      aria-label={`${label} problems solved`}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-300',
                          barClass,
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
