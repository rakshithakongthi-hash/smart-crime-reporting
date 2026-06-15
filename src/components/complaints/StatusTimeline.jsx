import { motion } from 'framer-motion'
import { CheckCircle2, Clock, Circle } from 'lucide-react'
import { COMPLAINT_STATUSES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function StatusTimeline({ currentStatus }) {
  const currentStep = COMPLAINT_STATUSES.find(s => s.value === currentStatus)?.step || 1

  return (
    <div className="py-2">
      <h3 className="text-sm font-semibold text-dark-800 dark:text-dark-200 mb-4">Investigation Progress</h3>
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-dark-200 dark:bg-dark-700" />
        {/* Progress line */}
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${((currentStep - 1) / (COMPLAINT_STATUSES.length - 1)) * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute left-4 top-0 w-0.5 bg-primary-500 origin-top"
        />

        <div className="space-y-5">
          {COMPLAINT_STATUSES.map((s, i) => {
            const done   = currentStep > s.step
            const active = currentStep === s.step
            return (
              <motion.div
                key={s.value}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="relative flex items-start gap-4 pl-10"
              >
                {/* Icon */}
                <div className={cn(
                  'absolute left-0 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all z-10',
                  done   ? 'bg-primary-600 border-primary-600 text-white' :
                  active ? 'bg-white dark:bg-dark-900 border-primary-500 text-primary-600' :
                           'bg-white dark:bg-dark-900 border-dark-300 dark:border-dark-600 text-dark-400',
                )}>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : active ? (
                    <motion.div
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    >
                      <Clock className="w-3.5 h-3.5" />
                    </motion.div>
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className={cn(active && 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800/30 rounded-xl p-3 -mx-3', 'flex-1')}>
                  <div className="flex items-center gap-2">
                    <p className={cn(
                      'text-sm font-semibold',
                      done   ? 'text-primary-600 dark:text-primary-400' :
                      active ? 'text-dark-900 dark:text-white' :
                               'text-muted',
                    )}>
                      {s.label}
                    </p>
                    {active && (
                      <span className="badge-blue text-xs">Current</span>
                    )}
                  </div>
                  {active && (
                    <p className="text-xs text-muted mt-1">Your complaint is currently at this stage.</p>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
