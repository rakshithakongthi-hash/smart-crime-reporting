import { cn } from '@/lib/utils'

export default function Spinner({ size = 'md', className = '', color = 'primary' }) {
  const sizes = {
    xs:  'w-3 h-3 border',
    sm:  'w-5 h-5 border-2',
    md:  'w-8 h-8 border-2',
    lg:  'w-12 h-12 border-3',
    xl:  'w-16 h-16 border-4',
  }
  const colors = {
    primary: 'border-primary-600 border-t-transparent',
    white:   'border-white border-t-transparent',
    gray:    'border-dark-400 border-t-transparent',
  }
  return (
    <div
      className={cn(
        'rounded-full animate-spin',
        sizes[size] || sizes.md,
        colors[color] || colors.primary,
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  )
}
