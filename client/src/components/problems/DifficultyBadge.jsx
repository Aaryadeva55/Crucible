import { Badge } from '../ui'
import { DIFFICULTY_BADGE_VARIANT } from '../../utils/constants'

export default function DifficultyBadge({ difficulty, className = '' }) {
  const variant = DIFFICULTY_BADGE_VARIANT[difficulty] || 'default'
  return (
    <Badge variant={variant} className={className}>
      {difficulty || 'Unknown'}
    </Badge>
  )
}
