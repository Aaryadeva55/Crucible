import { Link } from 'react-router-dom'
import { Badge, Button, Card, CardContent } from '../components/ui'

export default function PlaceholderPage({ title, description, milestone }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <Card>
        <CardContent className="p-8 space-y-4">
          {milestone && <Badge variant="default">Scheduled for {milestone}</Badge>}
          <h1 className="text-xl font-semibold tracking-tight text-text">{title}</h1>
          <p className="text-sm text-text-muted leading-relaxed">
            {description ||
              'This route is wired in the application shell and will be implemented in an upcoming milestone.'}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Link to="/">
              <Button variant="secondary" size="sm">
                Back to Home
              </Button>
            </Link>
            <Link to="/problems">
              <Button variant="ghost" size="sm">
                Problems
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
