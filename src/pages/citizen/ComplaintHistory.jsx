import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, Filter, FileText, ArrowRight, Download, RefreshCw,
  ChevronDown, LayoutGrid, List
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { complaintService } from '@/services/complaintService'
import { StatusBadge } from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { SkeletonTable } from '@/components/ui/Skeleton'
import StatusTimeline from '@/components/complaints/StatusTimeline'
import ChatWindow from '@/components/chat/ChatWindow'
import Modal from '@/components/ui/Modal'
import { formatDate, timeAgo, truncate, complaintsToCSV, downloadAsFile, getRiskColor, getRiskLabel } from '@/lib/utils'
import { COMPLAINT_STATUSES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function ComplaintHistory() {
  const { profile } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [view, setView]             = useState('list')
  const [selected, setSelected]     = useState(null)
  const [chatOpen, setChatOpen]     = useState(false)

  useEffect(() => {
    async function load() {
      if (!profile) return
      setLoading(true)
      const { data } = await complaintService.getByCitizen(profile.id)
      setComplaints(data || [])
      setLoading(false)
    }
    load()
  }, [profile])

  const filtered = complaints.filter(c => {
    const matchSearch = !search ||
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.fir_number?.toLowerCase().includes(search.toLowerCase()) ||
      c.crime_type?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || c.status === filterStatus
    return matchSearch && matchStatus
  })

  const handleExport = () => {
    const csv = complaintsToCSV(filtered)
    downloadAsFile(csv, 'my-complaints.csv', 'text/csv')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="text-muted mt-1">{complaints.length} total complaint{complaints.length !== 1 ? 's' : ''} registered</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={Download} onClick={handleExport}>Export CSV</Button>
          <Link to="/citizen/file-fir" className="btn-primary btn-sm gap-2">
            <FileText className="w-4 h-4" /> New FIR
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by title, FIR number, or crime type…"
            className="input pl-10"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="input sm:w-48 bg-white dark:bg-dark-800 cursor-pointer"
        >
          <option value="">All Statuses</option>
          {COMPLAINT_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <div className="flex rounded-xl border border-dark-200 dark:border-dark-700 overflow-hidden">
          {['list','grid'].map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn('px-3 py-2 transition-colors', view === v ? 'bg-primary-600 text-white' : 'hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-500')}
            >
              {v === 'list' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? <SkeletonTable rows={5} /> : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FileText className="w-12 h-12 text-dark-300 dark:text-dark-600 mx-auto mb-3" />
          <p className="font-medium text-dark-900 dark:text-white">No complaints found</p>
          <p className="text-muted text-sm mt-1">{search || filterStatus ? 'Try different filters' : 'File your first FIR to get started'}</p>
        </div>
      ) : view === 'list' ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-100 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted uppercase tracking-wider">FIR No.</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Title</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Crime Type</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Risk</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-100 dark:divide-dark-700">
                {filtered.map((c, i) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-dark-50 dark:hover:bg-dark-800/40 transition-colors cursor-pointer"
                    onClick={() => setSelected(c)}
                  >
                    <td className="px-5 py-3.5 text-sm font-mono text-primary-600 dark:text-primary-400 font-medium">{c.fir_number}</td>
                    <td className="px-5 py-3.5 text-sm text-dark-900 dark:text-white font-medium max-w-[200px]"><p className="truncate">{c.title}</p></td>
                    <td className="px-5 py-3.5 text-sm text-muted">{c.crime_type}</td>
                    <td className="px-5 py-3.5 text-sm text-muted">{formatDate(c.incident_date)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-3.5">
                      <span className={cn('text-sm font-bold', getRiskColor(c.risk_score || 50))}>
                        {getRiskLabel(c.risk_score || 50)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button className="btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); setSelected(c) }}>
                        View <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card-hover p-5 cursor-pointer"
              onClick={() => setSelected(c)}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <StatusBadge status={c.status} />
                <span className={cn('text-xs font-bold', getRiskColor(c.risk_score || 50))}>
                  {getRiskLabel(c.risk_score || 50)} Risk
                </span>
              </div>
              <p className="font-semibold text-dark-900 dark:text-white mb-1">{c.title}</p>
              <p className="text-xs font-mono text-primary-600 dark:text-primary-400 mb-2">{c.fir_number}</p>
              <p className="text-sm text-muted mb-3">{truncate(c.description, 70)}</p>
              <div className="flex justify-between text-xs text-muted">
                <span>{c.crime_type}</span>
                <span>{timeAgo(c.created_at)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Complaint Details" size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-xs text-muted font-mono">{selected.fir_number}</p>
                <h3 className="font-bold text-dark-900 dark:text-white text-lg">{selected.title}</h3>
              </div>
              <StatusBadge status={selected.status} />
            </div>

            <StatusTimeline currentStatus={selected.status} />

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              {[
                ['Crime Type', selected.crime_type],
                ['Location', selected.location],
                ['Date', formatDate(selected.incident_date)],
                ['Time', selected.incident_time],
                ['Risk Score', `${selected.risk_score || 50}/100`],
                ['Filed On', formatDate(selected.created_at)],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-muted">{k}</p>
                  <p className="font-semibold text-dark-900 dark:text-white mt-0.5">{v}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="text-muted text-sm mb-1">Description</p>
              <p className="text-dark-800 dark:text-dark-200 text-sm leading-relaxed">{selected.description}</p>
            </div>

            <div className="flex gap-3 flex-wrap">
              <Button variant="primary" icon={ArrowRight} onClick={() => setChatOpen(true)}>
                Chat with Officer
              </Button>
              <Button variant="secondary" icon={Download} onClick={() => {}}>
                Download Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Chat Modal */}
      <Modal isOpen={chatOpen} onClose={() => setChatOpen(false)} title={`Chat — ${selected?.fir_number}`} size="lg">
        {selected && <ChatWindow complaintId={selected.id} receiverId="officer-1" />}
      </Modal>
    </div>
  )
}
