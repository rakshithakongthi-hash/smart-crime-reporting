import { cn } from '@/lib/utils'
import { forwardRef } from 'react'
import { AlertCircle } from 'lucide-react'

const Input = forwardRef(({
  label,
  error,
  hint,
  icon: Icon,
  iconRight,
  className = '',
  containerClass = '',
  required,
  ...props
}, ref) => {
  return (
    <div className={cn('form-group', containerClass)}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-danger-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400 dark:text-dark-500 pointer-events-none">
            <Icon className="w-4 h-4" />
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            'input',
            Icon && 'pl-10',
            iconRight && 'pr-10',
            error && 'input-error',
            className,
          )}
          {...props}
        />
        {iconRight && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-400 dark:text-dark-500">
            <iconRight className="w-4 h-4" />
          </span>
        )}
      </div>
      {error && (
        <p className="error-msg">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs text-muted mt-1">{hint}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input

export const Textarea = forwardRef(({ label, error, hint, className = '', containerClass = '', required, ...props }, ref) => {
  return (
    <div className={cn('form-group', containerClass)}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-danger-500 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        className={cn('input min-h-[100px] resize-y', error && 'input-error', className)}
        {...props}
      />
      {error && (
        <p className="error-msg">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      )}
      {hint && !error && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  )
})

Textarea.displayName = 'Textarea'


export const Select = forwardRef(({ label, error, hint, options = [], className = '', containerClass = '', required, placeholder, ...props }, ref) => {
  return (
    <div className={cn('form-group', containerClass)}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-danger-500 ml-0.5">*</span>}
        </label>
      )}
      <select
        ref={ref}
        className={cn('input bg-white dark:bg-dark-800 cursor-pointer', error && 'input-error', className)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) =>
          typeof opt === 'string'
            ? <option key={opt} value={opt}>{opt}</option>
            : <option key={opt.value} value={opt.value}>{opt.label}</option>
        )}
      </select>
      {error && <p className="error-msg"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
      {hint && !error && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  )
})

Select.displayName = 'Select'

