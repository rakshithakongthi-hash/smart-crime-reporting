import { supabase, isDemoMode } from '@/lib/supabase'

const MOCK_MESSAGES = {
  '1': [
    { id: '1', sender_id: 'officer-1', receiver_id: 'demo-citizen', content: 'We have received your complaint and will begin investigation shortly.', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: '2', sender_id: 'demo-citizen', receiver_id: 'officer-1', content: 'Thank you officer. Please let me know if you need any additional information.', is_read: true, created_at: new Date(Date.now() - 82800000).toISOString() },
    { id: '3', sender_id: 'officer-1', receiver_id: 'demo-citizen', content: 'We will need you to visit the station on Monday at 10 AM for statement recording.', is_read: false, created_at: new Date(Date.now() - 3600000).toISOString() },
  ],
}



export const chatService = {
  async getMessages(complaintId) {
    if (isDemoMode()) return { data: MOCK_MESSAGES[complaintId] || [], error: null }
    const { data, error } = await supabase
      .from('messages')
      .select('*, sender:profiles!sender_id(full_name, avatar_url)')
      .eq('complaint_id', complaintId)
      .order('created_at', { ascending: true })
    return { data, error }
  },

  async sendMessage({ senderId, receiverId, complaintId, content }) {
    if (isDemoMode()) {
      const msg = {
        id: String(Date.now()),
        sender_id: senderId,
        receiver_id: receiverId,
        complaint_id: complaintId,
        content,
        is_read: false,
        created_at: new Date().toISOString(),
      }
      if (!MOCK_MESSAGES[complaintId]) MOCK_MESSAGES[complaintId] = []
      MOCK_MESSAGES[complaintId].push(msg)
      return { data: msg, error: null }
    }
    const { data, error } = await supabase.from('messages').insert({
      sender_id: senderId,
      receiver_id: receiverId,
      complaint_id: complaintId,
      content,
      is_read: false,
    }).select().single()
    return { data, error }
  },

  subscribeToMessages(complaintId, callback) {
    if (isDemoMode()) return { unsubscribe: () => {} }
    const channel = supabase
      .channel(`messages:${complaintId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `complaint_id=eq.${complaintId}`,
      }, callback)
      .subscribe()
    return { unsubscribe: () => supabase.removeChannel(channel) }
  },

  async markRead(complaintId, userId) {
    if (isDemoMode()) return { error: null }
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('complaint_id', complaintId)
      .eq('receiver_id', userId)
    return { error }
  },
}
