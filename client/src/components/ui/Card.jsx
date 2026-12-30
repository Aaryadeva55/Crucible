import { cn } from '../../utils/cn'

export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-lg bg-surface border border-border',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className = '', children, ...props }) {
  return (
    <div
      className={cn('px-5 py-4 border-b border-border', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({ className = '', children, ...props }) {
  return (
    <h3
      className={cn('text-base font-semibold tracking-tight text-text', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({ className = '', children, ...props }) {
  return (
    <p
      className={cn('mt-1 text-sm text-text-muted', className)}
      {...props}
    >
      {children}
    </p>
  )
}

export function CardContent({ className = '', children, ...props }) {
  return (
    <div className={cn('px-5 py-4', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ className = '', children, ...props }) {
  return (
    <div
      className={cn('px-5 py-3 border-t border-border flex items-center justify-end gap-2', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
