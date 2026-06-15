import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  icon: Icon,
  iconRight,
  disabled,
  ...props
}, ref) => {
  const variants = {
    primary:   'btn-primary',
    secondary: 'btn-secondary',
    danger:    'btn-danger',
    accent:    'btn-accent',
    ghost:     'btn-ghost',
    outline:   'btn border border-primary-600 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 focus:ring-primary-500',
  }
  const sizes = {
    xs: 'btn-sm text-xs px-2.5 py-1',
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg',
  }

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 flex-shrink-0" />
      ) : null}
      {children}
      {iconRight && !loading && <iconRight className="w-4 h-4 flex-shrink-0" />}
    </button>
  )
})

Button.displayName = 'Button'
export default Button
