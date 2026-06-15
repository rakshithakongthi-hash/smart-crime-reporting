import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Check, CheckCheck, X, Filter, AlertCircle, MessageCircle, Shield, Info } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { notificationService } from '@/services/notificationService'
import { timeAgo } from '@/lib/utils'
import { cn } from '@/lib/utils'

const TYPE_ICONS = {
  fir_submitted:  { icon: Shield,        color: 'text-primary-600 bg-primary-100 dark:bg-primary-900/30 dark:text-primary-400' },
  fir_accepted:   { icon: CheckCheck,    color: 'text-success-600 bg-success-100 dark:bg-success-900/30 dark:text-success-400' },
  fir_assigned:   { icon: Shield,        color: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400' },
  status_changed: { icon: AlertCircle,   color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400' },
  case_closed:    { icon: CheckCheck,    color: 'text-success-600 bg-success-100 dark:bg-success-900/30 dark:text-success-400' },
  message:        { icon: MessageCircle, color: 'text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-400' },
  system:         { icon: Info,          color: 'text-dark-500 bg-dark-100 dark:bg-dark-700 dark:text-dark-400' },
}

export default function NotificationCenter({ onClose }) {
  const { profile } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('all')
  const ref = useRef(null)

  useEffect(() => {
    async function load() {
      if (!profile) return
      const { data } = await notificationService.getByUser(profile.id)
      setNotifications(data || [])
    }
    load()

    // Realtime
    const { unsubscribe } = notificationService.subscribeToNotifications(profile?.id, (payload) => {
      if (payload.new) setNotifications(prev => [payload.new, ...prev])
    })
    return () => unsubscribe()
  }, [profile])

  useEffect(() => {
    function outside(e) { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [onClose])

  const handleMarkRead = async (id) => {
    await notificationService.markAsRead(id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead(profile?.id)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const filtered = filter === 'unread'
    ? notifications.filter(n => !n.is_read)
    : notifications

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.95 }}
      transition={{ duration: 0.18 }}
      className="absolute right-0 top-full mt-2 w-96 bg-white dark:bg-dark-800 rounded-2xl shadow-elevation border border-dark-200 dark:border-dark-700 overflow-hidden z-50"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-dark-100 dark:border-dark-700">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-dark-600 dark:text-dark-300" />
          <span className="font-semibold text-dark-900 dark:text-white text-sm">Notifications</span>
          {unreadCount > 0 && (
            <span className="badge-red text-xs">{unreadCount}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium">
              Mark all read
            </button>
          )}
          <button onClick={onClose} className="p-1 hover:bg-dark-100 dark:hover:bg-dark-700 rounded-lg text-dark-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex border-b border-dark-100 dark:border-dark-700">
        {['all','unread'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'flex-1 py-2 text-xs font-semibold capitalize transition-colors',
              filter === f ? 'border-b-2 border-primary-600 text-primary-600 dark:text-primary-400' : 'text-muted hover:text-dark-900 dark:hover:text-white',
            )}
          >
            {f} {f === 'unread' && unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="max-h-96 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-10 text-center">
            <Bell className="w-8 h-8 text-dark-300 dark:text-dark-600 mx-auto mb-2" />
            <p className="text-muted text-sm">No notifications</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filtered.map((n, i) => {
              const { icon: Icon, color } = TYPE_ICONS[n.type] || TYPE_ICONS.system
              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={cn(
                    'flex gap-3 px-4 py-3 border-b border-dark-50 dark:border-dark-700/50 hover:bg-dark-50 dark:hover:bg-dark-700/40 transition-colors cursor-pointer',
                    !n.is_read && 'bg-primary-50/50 dark:bg-primary-900/10',
                  )}
                  onClick={() => handleMarkRead(n.id)}
                >
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5', color)}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-dark-900 dark:text-white leading-tight">{n.title}</p>
                    <p className="text-xs text-muted mt-0.5 leading-relaxed">{n.body}</p>
                    <p className="text-xs text-muted mt-1">{timeAgo(n.created_at)}</p>
                  </div>
                  {!n.is_read && (
                    <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-2" />
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  )
}
