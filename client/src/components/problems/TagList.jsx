import { Badge } from '../ui'
import { cn } from '../../utils/cn'

export default function TagList({
  tags = [],
  limit,
  activeTag = '',
  onTagClick,
  className = '',
}) {
  if (!Array.isArray(tags) || tags.length === 0) {
    return null
  }

  const visible = typeof limit === 'number' ? tags.slice(0, limit) : tags
  const overflow = typeof limit === 'number' ? tags.length - visible.length : 0

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {visible.map((tag) => {
        const isActive =
          activeTag && activeTag.toLowerCase() === tag.toLowerCase()

        if (onTagClick) {
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              aria-pressed={isActive}
              className="cursor-pointer rounded-md focus-visible:outline-offset-1"
            >
              <Badge
                variant={isActive ? 'accent' : 'default'}
                className="hover:border-border-strong hover:text-text transition-colors"
              >
                {tag}
              </Badge>
            </button>
          )
        }

        return (
          <Badge key={tag} variant={isActive ? 'accent' : 'default'}>
            {tag}
          </Badge>
        )
      })}
      {overflow > 0 && (
        <Badge variant="default" className="text-text-subtle">
          +{overflow}
        </Badge>
      )}
    </div>
  )
}
