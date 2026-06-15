import { cn } from '@/lib/utils'

export function SkeletonBox({ className = '' }) {
  return <div className={cn('skeleton', className)} />
}

export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-3">
        <SkeletonBox className="w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonBox className="h-4 w-1/2" />
          <SkeletonBox className="h-3 w-1/3" />
        </div>
      </div>
      <SkeletonBox className="h-3 w-full" />
      <SkeletonBox className="h-3 w-4/5" />
    </div>
  )
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 items-center py-3 px-4 border-b border-dark-100 dark:border-dark-700">
          <SkeletonBox className="h-4 w-8" />
          <SkeletonBox className="h-4 flex-1" />
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-4 w-20" />
          <SkeletonBox className="h-6 w-16 rounded-full" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card p-5 flex gap-4 items-start">
          <SkeletonBox className="w-12 h-12 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonBox className="h-3 w-2/3" />
            <SkeletonBox className="h-7 w-1/2" />
            <SkeletonBox className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}
