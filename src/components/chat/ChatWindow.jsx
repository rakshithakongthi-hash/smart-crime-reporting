import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Paperclip, Check, CheckCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { chatService } from '@/services/chatService'
import Avatar from '@/components/ui/Avatar'
import { formatDateTime, timeAgo } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function ChatWindow({ complaintId, receiverId }) {
  const { profile } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText]         = useState('')
  const [sending, setSending]   = useState(false)
  const [typing, setTyping]     = useState(false)
  const bottomRef               = useRef(null)

  useEffect(() => {
    async function load() {
      const { data } = await chatService.getMessages(complaintId)
      setMessages(data || [])
    }
    load()

    // Subscribe to realtime
    const { unsubscribe } = chatService.subscribeToMessages(complaintId, (payload) => {
      if (payload.new) {
        setMessages(prev => {
          if (prev.find(m => m.id === payload.new.id)) return prev
          return [...prev, payload.new]
        })
      }
    })

    return () => unsubscribe()
  }, [complaintId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!text.trim() || sending) return
    setSending(true)
    const content = text.trim()
    setText('')

    // Optimistic update
    const optimistic = {
      id: `temp-${Date.now()}`,
      sender_id: profile?.id,
      content,
      created_at: new Date().toISOString(),
      optimistic: true,
    }
    setMessages(prev => [...prev, optimistic])

    const { data, error } = await chatService.sendMessage({
      senderId:    profile?.id,
      receiverId,
      complaintId,
      content,
    })

    if (!error && data) {
      setMessages(prev => prev.map(m => m.id === optimistic.id ? data : m))
    }
    setSending(false)

    // Simulate officer reply in demo mode
    if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('placeholder')) {
      setTimeout(() => {
        setTyping(true)
        setTimeout(() => {
          setTyping(false)
          setMessages(prev => [...prev, {
            id: `demo-reply-${Date.now()}`,
            sender_id: receiverId,
            content: 'Thank you for the update. We are actively working on your case and will keep you informed of any developments.',
            created_at: new Date().toISOString(),
          }])
        }, 2000)
      }, 1000)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const isMe = (msg) => msg.sender_id === profile?.id

  return (
    <div className="flex flex-col h-[500px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted text-sm">No messages yet. Start the conversation.</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const mine = isMe(msg)
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
                className={cn('flex items-end gap-2', mine ? 'justify-end' : 'justify-start')}
              >
                {!mine && (
                  <Avatar name="Officer" size="xs" className="flex-shrink-0 mb-0.5" />
                )}
                <div className={cn(
                  'max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                  mine
                    ? 'bg-primary-600 text-white rounded-br-sm'
                    : 'bg-dark-100 dark:bg-dark-700 text-dark-900 dark:text-white rounded-bl-sm',
                  msg.optimistic && 'opacity-60',
                )}>
                  <p>{msg.content}</p>
                  <div className={cn('flex items-center gap-1 mt-1', mine ? 'justify-end' : 'justify-start')}>
                    <span className={cn('text-xs', mine ? 'text-primary-200' : 'text-muted')}>
                      {timeAgo(msg.created_at)}
                    </span>
                    {mine && (
                      msg.optimistic
                        ? <Check className="w-3 h-3 text-primary-300" />
                        : <CheckCheck className="w-3 h-3 text-primary-200" />
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {/* Typing indicator */}
        {typing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <Avatar name="Officer" size="xs" />
            <div className="bg-dark-100 dark:bg-dark-700 rounded-2xl rounded-bl-sm px-4 py-2.5 flex gap-1 items-center">
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
                  className="w-1.5 h-1.5 bg-dark-400 rounded-full"
                />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-dark-100 dark:border-dark-700 p-3">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type a message… (Enter to send)"
              rows={1}
              className="input pr-10 resize-none max-h-32 overflow-y-auto leading-relaxed"
              style={{ minHeight: '42px' }}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 disabled:opacity-50 transition-colors flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
