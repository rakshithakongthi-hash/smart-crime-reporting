import { cn, getStatusColor } from '@/lib/utils'

export function Badge({ children, variant = 'gray', className = '' }) {
  const variants = {
    blue:    'badge-blue',
    green:   'badge-green',
    amber:   'badge-amber',
    red:     'badge-red',
    gray:    'badge-gray',
    purple:  'badge-purple',
    indigo:  'badge bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    orange:  'badge bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
    cyan:    'badge bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
  }
  return (
    <span className={cn(variants[variant] || variants.gray, className)}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  const labels = {
    submitted:     'Submitted',
    under_review:  'Under Review',
    assigned:      'Assigned',
    investigation: 'Investigation',
    evidence:      'Evidence Collection',
    processing:    'Processing',
    resolved:      'Resolved',
    closed:        'Closed',
  }
  return (
    <span className={cn(getStatusColor(status))}>
      {labels[status] || status}
    </span>
  )
}

export function RoleBadge({ role }) {
  const map = {
    citizen: { label: 'Citizen',  variant: 'blue' },
    police:  { label: 'Officer',  variant: 'indigo' },
    admin:   { label: 'Admin',    variant: 'purple' },
  }
  const { label, variant } = map[role] || { label: role, variant: 'gray' }
  return <Badge variant={variant}>{label}</Badge>
}
