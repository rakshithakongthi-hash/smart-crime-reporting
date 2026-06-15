import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Bell, CheckCheck, Filter } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { notificationService } from '@/services/notificationService'
import { timeAgo } from '@/lib/utils'
import { AlertCircle, MessageCircle, Shield, Info, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const TYPE_ICONS = {
  fir_submitted:  { icon: Shield,        bg: 'bg-primary-100 dark:bg-primary-900/30',  text: 'text-primary-600 dark:text-primary-400' },
  fir_accepted:   { icon: CheckCircle2,  bg: 'bg-success-100 dark:bg-success-900/30',  text: 'text-success-600 dark:text-success-400' },
  fir_assigned:   { icon: Shield,        bg: 'bg-indigo-100 dark:bg-indigo-900/30',    text: 'text-indigo-600 dark:text-indigo-400' },
  status_changed: { icon: AlertCircle,   bg: 'bg-amber-100 dark:bg-amber-900/30',      text: 'text-amber-600 dark:text-amber-400' },
  case_closed:    { icon: CheckCircle2,  bg: 'bg-success-100 dark:bg-success-900/30',  text: 'text-success-600 dark:text-success-400' },
  message:        { icon: MessageCircle, bg: 'bg-cyan-100 dark:bg-cyan-900/30',        text: 'text-cyan-600 dark:text-cyan-400' },
  system:         { icon: Info,          bg: 'bg-dark-100 dark:bg-dark-700',           text: 'text-dark-500 dark:text-dark-400' },
}

export default function Notifications() {
  const { profile } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (!profile) return
      const { data } = await notificationService.getByUser(profile.id)
      setNotifications(data || [])
      setLoading(false)
    }
    load()
  }, [profile])

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead(profile?.id)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const handleMarkRead = async (id) => {
    await notificationService.markAsRead(id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const filtered = filter === 'unread' ? notifications.filter(n => !n.is_read) : notifications
  const unread = notifications.filter(n => !n.is_read).length

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="text-muted mt-1">{unread} unread notification{unread !== 1 ? 's' : ''}</p>
        </div>
        {unread > 0 && (
          <button onClick={handleMarkAllRead} className="btn-secondary btn-sm gap-2">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all','unread'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn('px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all', filter === f ? 'bg-primary-600 text-white' : 'bg-dark-100 dark:bg-dark-800 text-muted hover:text-dark-900 dark:hover:text-white')}
          >
            {f} {f === 'unread' && unread > 0 ? `(${unread})` : ''}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="card p-4 skeleton h-20" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell className="w-12 h-12 text-dark-300 dark:text-dark-600 mx-auto mb-3" />
          <p className="font-medium text-dark-900 dark:text-white">No notifications</p>
          <p className="text-muted text-sm mt-1">{filter === 'unread' ? 'All caught up!' : 'Nothing here yet.'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n, i) => {
            const { icon: Icon, bg, text } = TYPE_ICONS[n.type] || TYPE_ICONS.system
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={cn('card p-4 flex gap-4 cursor-pointer hover:shadow-elevation transition-all', !n.is_read && 'border-l-4 border-l-primary-500')}
                onClick={() => handleMarkRead(n.id)}
              >
                <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0', bg)}>
                  <Icon className={cn('w-5 h-5', text)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn('text-sm font-semibold', !n.is_read ? 'text-dark-900 dark:text-white' : 'text-dark-700 dark:text-dark-300')}>{n.title}</p>
                    {!n.is_read && <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />}
                  </div>
                  <p className="text-sm text-muted mt-0.5 leading-relaxed">{n.body}</p>
                  <p className="text-xs text-muted mt-1.5">{timeAgo(n.created_at)}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
