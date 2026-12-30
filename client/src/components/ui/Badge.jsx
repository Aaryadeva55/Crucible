import { cn } from '../../utils/cn'

const variantStyles = {
  default: 'bg-surface-elevated text-text-muted border-border',
  accent: 'bg-accent/12 text-amber-300 border-accent/30',
  success: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/25',
  warning: 'bg-amber-500/12 text-amber-300 border-amber-500/25',
  danger: 'bg-rose-500/12 text-rose-300 border-rose-500/25',
  info: 'bg-sky-500/12 text-sky-300 border-sky-500/25',
  purple: 'bg-violet-500/12 text-violet-300 border-violet-500/25',
  orange: 'bg-orange-500/12 text-orange-300 border-orange-500/25',
}

const dotStyles = {
  default: 'bg-text-subtle',
  accent: 'bg-amber-400',
  success: 'bg-emerald-400',
  warning: 'bg-amber-400',
  danger: 'bg-rose-400',
  info: 'bg-sky-400',
  purple: 'bg-violet-400',
  orange: 'bg-orange-400',
}

export default function Badge({
  children,
  variant = 'default',
  dot = false,
  className = '',
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap',
        variantStyles[variant] || variantStyles.default,
        className,
      )}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotStyles[variant] || dotStyles.default)}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}
