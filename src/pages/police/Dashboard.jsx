import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FolderOpen, CheckCircle2, Clock, TrendingUp, Search,
  ArrowRight, Filter, MessageCircle, User, MapPin, Calendar
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { complaintService } from '@/services/complaintService'
import { StatCard } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { SkeletonStats, SkeletonTable } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import ChatWindow from '@/components/chat/ChatWindow'
import StatusTimeline from '@/components/complaints/StatusTimeline'
import { formatDate, timeAgo, getRiskColor, getRiskLabel } from '@/lib/utils'
import { COMPLAINT_STATUSES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function PoliceDashboard() {
  const { profile } = useAuth()
  const toast = useToast()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [selected, setSelected]     = useState(null)
  const [chatOpen, setChatOpen]     = useState(false)
  const [updating, setUpdating]     = useState(false)
  const [notes, setNotes]           = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const { data } = await complaintService.getAll({ limit: 100 })
        setComplaints(data || [])
      } catch (err) {
        console.warn('Police dashboard load error:', err.message)
        setComplaints([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = {
    total:    complaints.length,
    pending:  complaints.filter(c => ['submitted','under_review'].includes(c.status)).length,
    active:   complaints.filter(c => ['assigned','investigation','evidence','processing'].includes(c.status)).length,
    resolved: complaints.filter(c => ['resolved','closed'].includes(c.status)).length,
  }

  const filtered = complaints.filter(c => {
    const s = !filterStatus || c.status === filterStatus
    const q = !search || c.title?.toLowerCase().includes(search.toLowerCase()) || c.fir_number?.toLowerCase().includes(search.toLowerCase())
    return s && q
  })

  const handleStatusUpdate = async (newStatus) => {
    if (!selected) return
    setUpdating(true)
    const { data, error } = await complaintService.updateStatus(selected.id, newStatus, notes)
    setUpdating(false)
    if (error) {
      toast.error('Update failed', error.message)
    } else {
      setComplaints(prev => prev.map(c => c.id === selected.id ? { ...c, status: newStatus } : c))
      setSelected({ ...selected, status: newStatus })
      toast.success('Status Updated', `Case marked as "${newStatus}"`)
    }
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Police Dashboard</h1>
            <p className="text-muted mt-1">Welcome, {profile?.full_name}. Manage your assigned cases below.</p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      {loading ? <SkeletonStats /> : (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Total Cases"    value={stats.total}    icon={FolderOpen}    iconBg="bg-blue-100 dark:bg-blue-900/30"    iconColor="text-blue-600" />
          <StatCard title="Pending Review" value={stats.pending}  icon={Clock}         iconBg="bg-amber-100 dark:bg-amber-900/30"   iconColor="text-amber-600" />
          <StatCard title="Active Cases"   value={stats.active}   icon={TrendingUp}    iconBg="bg-indigo-100 dark:bg-indigo-900/30" iconColor="text-indigo-600" />
          <StatCard title="Resolved"       value={stats.resolved} icon={CheckCircle2}  iconBg="bg-green-100 dark:bg-green-900/30"   iconColor="text-green-600" change={8} />
        </div>
      )}

      {/* Case list */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-dark-100 dark:border-dark-700">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cases…" className="input pl-10" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input sm:w-44 bg-white dark:bg-dark-800 cursor-pointer">
            <option value="">All Statuses</option>
            {COMPLAINT_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {loading ? <SkeletonTable rows={6} /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-100 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50">
                  {['FIR No.','Title','Crime Type','Location','Filed','Status','Risk','Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-100 dark:divide-dark-700">
                {filtered.map((c, i) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="hover:bg-dark-50 dark:hover:bg-dark-800/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 text-xs font-mono text-primary-600 dark:text-primary-400 font-medium">{c.fir_number}</td>
                    <td className="px-4 py-3.5 text-sm font-medium text-dark-900 dark:text-white max-w-[160px]"><p className="truncate">{c.title}</p></td>
                    <td className="px-4 py-3.5 text-sm text-muted">{c.crime_type}</td>
                    <td className="px-4 py-3.5 text-sm text-muted max-w-[140px]"><p className="truncate">{c.location}</p></td>
                    <td className="px-4 py-3.5 text-sm text-muted whitespace-nowrap">{formatDate(c.incident_date)}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3.5"><span className={cn('text-xs font-bold', getRiskColor(c.risk_score || 50))}>{getRiskLabel(c.risk_score || 50)}</span></td>
                    <td className="px-4 py-3.5">
                      <button onClick={() => setSelected(c)} className="btn-ghost btn-sm">
                        Manage <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Case Detail Modal */}
      <Modal isOpen={!!selected && !chatOpen} onClose={() => setSelected(null)} title="Case Management" size="xl">
        {selected && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs text-muted font-mono">{selected.fir_number}</p>
                <h3 className="font-bold text-dark-900 dark:text-white text-lg mt-1">{selected.title}</h3>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <StatusBadge status={selected.status} />
                  <span className={cn('badge text-xs font-bold', getRiskColor(selected.risk_score || 50))}>
                    {getRiskLabel(selected.risk_score || 50)} Risk ({selected.risk_score || 50}/100)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Crime Type', selected.crime_type],
                  ['Category', selected.crime_category],
                  ['Incident Date', formatDate(selected.incident_date)],
                  ['Incident Time', selected.incident_time],
                  ['Location', selected.location],
                  ['Filed', timeAgo(selected.created_at)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-muted text-xs">{k}</p>
                    <p className="font-medium text-dark-900 dark:text-white mt-0.5">{v || '—'}</p>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-muted text-sm mb-1.5">Description</p>
                <p className="text-dark-800 dark:text-dark-200 text-sm leading-relaxed">{selected.description}</p>
              </div>

              {/* Investigation notes */}
              <div>
                <label className="label">Add Investigation Notes</label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add your investigation notes here…"
                  className="input min-h-[100px] resize-y text-sm"
                />
              </div>

              {/* Update status */}
              <div>
                <label className="label">Update Case Status</label>
                <div className="grid grid-cols-2 gap-2">
                  {COMPLAINT_STATUSES.filter(s => s.step > (COMPLAINT_STATUSES.find(x => x.value === selected.status)?.step || 0)).slice(0, 4).map(s => (
                    <button
                      key={s.value}
                      onClick={() => handleStatusUpdate(s.value)}
                      disabled={updating}
                      className="btn-secondary btn-sm text-left justify-start"
                    >
                      → {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <Button variant="primary" icon={MessageCircle} className="w-full" onClick={() => setChatOpen(true)}>
                Chat with Citizen
              </Button>
            </div>

            <StatusTimeline currentStatus={selected.status} />
          </div>
        )}
      </Modal>

      {/* Chat Modal */}
      <Modal isOpen={chatOpen} onClose={() => setChatOpen(false)} title={`Chat — ${selected?.fir_number}`} size="lg">
        {selected && <ChatWindow complaintId={selected.id} receiverId={selected.citizen_id} />}
      </Modal>
    </div>
  )
}
