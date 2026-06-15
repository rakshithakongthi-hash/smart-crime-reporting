import { supabase, isDemoMode, forceDemo } from '@/lib/supabase'

let MOCK_NOTIFICATIONS = [
  { id: '1', title: 'FIR Submitted', body: 'Your FIR-2024-100023 has been successfully submitted.', type: 'fir_submitted', is_read: false, created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', title: 'FIR Assigned', body: 'FIR-2024-100087 has been assigned to Officer Sharma.', type: 'fir_assigned', is_read: false, created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', title: 'Status Updated', body: 'FIR-2024-100134 status changed to Resolved.', type: 'status_changed', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '4', title: 'New Message', body: 'Officer Singh sent you a message regarding your case.', type: 'message', is_read: true, created_at: new Date(Date.now() - 172800000).toISOString() },
]

export const notificationService = {
  async getByUser(userId) {
    if (isDemoMode() || userId?.startsWith('demo')) return { data: MOCK_NOTIFICATIONS, error: null }
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50)
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      console.warn('notifications.getByUser fallback:', err.message)
      forceDemo()
      return { data: MOCK_NOTIFICATIONS, error: null }
    }
  },

  async markAsRead(id) {
    if (isDemoMode()) {
      const n = MOCK_NOTIFICATIONS.find(n => n.id === id)
      if (n) n.is_read = true
      return { error: null }
    }
    try {
      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id)
      if (error) throw error
      return { error: null }
    } catch {
      const n = MOCK_NOTIFICATIONS.find(n => n.id === id)
      if (n) n.is_read = true
      return { error: null }
    }
  },

  async markAllAsRead(userId) {
    if (isDemoMode() || userId?.startsWith('demo')) {
      MOCK_NOTIFICATIONS.forEach(n => n.is_read = true)
      return { error: null }
    }
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false)
      if (error) throw error
      return { error: null }
    } catch {
      MOCK_NOTIFICATIONS.forEach(n => n.is_read = true)
      return { error: null }
    }
  },

  async create({ userId, title, body, type = 'system' }) {
    const newNotif = { id: String(Date.now()), title, body, type, is_read: false, created_at: new Date().toISOString() }
    if (isDemoMode() || userId?.startsWith('demo')) {
      MOCK_NOTIFICATIONS.unshift(newNotif)
      return { error: null }
    }
    try {
      const { error } = await supabase
        .from('notifications')
        .insert({ user_id: userId, title, body, type, is_read: false })
      if (error) throw error
      return { error: null }
    } catch {
      MOCK_NOTIFICATIONS.unshift(newNotif)
      return { error: null }
    }
  },

  async getUnreadCount(userId) {
    if (isDemoMode() || userId?.startsWith('demo')) {
      return { count: MOCK_NOTIFICATIONS.filter(n => !n.is_read).length, error: null }
    }
    try {
      const { count, error } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false)
      if (error) throw error
      return { count, error: null }
    } catch {
      return { count: MOCK_NOTIFICATIONS.filter(n => !n.is_read).length, error: null }
    }
  },

  subscribeToNotifications(userId, callback) {
    if (isDemoMode() || userId?.startsWith('demo')) return { unsubscribe: () => {} }
    try {
      const subscription = supabase
        .channel(`notifications:${userId}`)
        .on('postgres_changes', {
          event: 'INSERT', schema: 'public',
          table: 'notifications', filter: `user_id=eq.${userId}`,
        }, callback)
        .subscribe()
      return { unsubscribe: () => supabase.removeChannel(subscription) }
    } catch {
      return { unsubscribe: () => {} }
    }
  },
}
