import { Badge, Spinner } from '../ui'
import { SUBMISSION_STATUS } from '../../utils/constants'

export default function VerdictBadge({ status, showSpinner = false, className = '' }) {
  const meta = SUBMISSION_STATUS[status] || {
    label: status || 'Unknown',
    variant: 'default',
    isTerminal: true,
  }

  const isActive = !meta.isTerminal && showSpinner

  return (
    <Badge variant={meta.variant} dot={!isActive} className={className}>
      {isActive && <Spinner size="sm" label={meta.label} className="h-3 w-3 text-current" />}
      {meta.label}
    </Badge>
  )
}
