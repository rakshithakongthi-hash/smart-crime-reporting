import { getInitials } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { User } from 'lucide-react'

export default function Avatar({ name, src, size = 'md', className = '' }) {
  const sizes = {
    xs:  'w-6 h-6 text-xs',
    sm:  'w-8 h-8 text-xs',
    md:  'w-10 h-10 text-sm',
    lg:  'w-12 h-12 text-base',
    xl:  'w-16 h-16 text-lg',
    '2xl': 'w-24 h-24 text-2xl',
  }

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={cn('rounded-full object-cover flex-shrink-0', sizes[size], className)}
      />
    )
  }

  if (name) {
    const colors = [
      'bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-200',
      'bg-accent-100 text-accent-700 dark:bg-accent-800 dark:text-accent-200',
      'bg-purple-100 text-purple-700 dark:bg-purple-800 dark:text-purple-200',
      'bg-success-100 text-success-700 dark:bg-success-800 dark:text-success-200',
      'bg-cyan-100 text-cyan-700 dark:bg-cyan-800 dark:text-cyan-200',
    ]
    const colorIdx = name.charCodeAt(0) % colors.length
    return (
      <div className={cn('rounded-full flex items-center justify-center font-semibold flex-shrink-0', sizes[size], colors[colorIdx], className)}>
        {getInitials(name)}
      </div>
    )
  }

  return (
    <div className={cn('rounded-full bg-dark-100 dark:bg-dark-700 flex items-center justify-center flex-shrink-0 text-dark-400', sizes[size], className)}>
      <User className="w-1/2 h-1/2" />
    </div>
  )
}
