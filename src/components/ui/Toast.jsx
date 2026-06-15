import { createContext, useContext, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const ToastContext = createContext(null)

let toastId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback(({ type = 'info', title, message, duration = 4000 }) => {
    const id = ++toastId
    setToasts((prev) => [...prev, { id, type, title, message }])
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration)
    }
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = {
    success: (title, message) => addToast({ type: 'success', title, message }),
    error:   (title, message) => addToast({ type: 'error',   title, message }),
    warning: (title, message) => addToast({ type: 'warning', title, message }),
    info:    (title, message) => addToast({ type: 'info',    title, message }),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onClose={() => removeToast(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast: t, onClose }) {
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-success-500" />,
    error:   <XCircle      className="w-5 h-5 text-danger-500" />,
    warning: <AlertCircle  className="w-5 h-5 text-warning-500" />,
    info:    <Info         className="w-5 h-5 text-primary-500" />,
  }
  const borders = {
    success: 'border-l-success-500',
    error:   'border-l-danger-500',
    warning: 'border-l-warning-500',
    info:    'border-l-primary-500',
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 60, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.9 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={cn(
        'pointer-events-auto w-full bg-white dark:bg-dark-800 rounded-xl shadow-elevation border border-dark-200 dark:border-dark-700 border-l-4 p-4 flex items-start gap-3',
        borders[t.type],
      )}
    >
      <div className="flex-shrink-0 mt-0.5">{icons[t.type]}</div>
      <div className="flex-1 min-w-0">
        {t.title && <p className="font-semibold text-dark-900 dark:text-white text-sm">{t.title}</p>}
        {t.message && <p className="text-dark-600 dark:text-dark-300 text-sm mt-0.5">{t.message}</p>}
      </div>
      <button onClick={onClose} className="flex-shrink-0 p-0.5 rounded hover:bg-dark-100 dark:hover:bg-dark-700 text-dark-400 transition-colors">
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
