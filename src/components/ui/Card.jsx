import { cn } from '@/lib/utils'

export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div className={cn(hover ? 'card-hover' : 'card', className)} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return <div className={cn('px-6 py-4 border-b border-dark-100 dark:border-dark-700', className)}>{children}</div>
}

export function CardBody({ children, className = '' }) {
  return <div className={cn('p-6', className)}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return <div className={cn('px-6 py-4 border-t border-dark-100 dark:border-dark-700', className)}>{children}</div>
}

export function StatCard({ title, value, icon: Icon, iconBg = 'bg-primary-100 dark:bg-primary-900/30', iconColor = 'text-primary-600 dark:text-primary-400', change, changeLabel, className = '' }) {
  const isPositive = parseFloat(change) >= 0
  return (
    <div className={cn('stat-card', className)}>
      <div className={cn('stat-icon', iconBg)}>
        <Icon className={cn('w-6 h-6', iconColor)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-muted text-sm font-medium truncate">{title}</p>
        <p className="text-2xl font-bold text-dark-900 dark:text-white mt-0.5">{value}</p>
        {change !== undefined && (
          <p className={cn('text-xs font-medium mt-1', isPositive ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400')}>
            {isPositive ? '↑' : '↓'} {Math.abs(change)}% {changeLabel || 'vs last month'}
          </p>
        )}
      </div>
    </div>
  )
}
