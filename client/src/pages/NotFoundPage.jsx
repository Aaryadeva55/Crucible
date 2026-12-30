import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">
        404 Not Found
      </p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-text">
        This page doesn&apos;t exist
      </h1>
      <p className="mt-2 text-sm text-text-muted">
        The link may be broken, or the resource you&apos;re looking for isn&apos;t available.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link to="/">
          <Button variant="primary">Go Home</Button>
        </Link>
        <Link to="/problems">
          <Button variant="secondary">Browse Problems</Button>
        </Link>
      </div>
    </div>
  )
}
