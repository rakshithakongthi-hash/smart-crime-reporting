import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FilePlus, FileText, Bell, AlertTriangle, Clock,
  CheckCircle2, TrendingUp, MessageCircle, ArrowRight, Shield
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { complaintService } from '@/services/complaintService'
import { StatCard } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { SkeletonStats, SkeletonCard } from '@/components/ui/Skeleton'
import { formatDate, timeAgo, truncate } from '@/lib/utils'
import { COMPLAINT_STATUSES } from '@/lib/constants'

function FadeIn({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default function CitizenDashboard() {
  const { profile } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [stats, setStats]           = useState(null)
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    async function load() {
      if (!profile) return
      setLoading(true)
      try {
        const [{ data: c }, { data: s }] = await Promise.all([
          complaintService.getByCitizen(profile.id),
          complaintService.getStats(),
        ])
        setComplaints(c || [])
        setStats(s || {})
      } catch (err) {
        console.warn('Dashboard load error:', err.message)
        setComplaints([])
        setStats({})
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [profile])

  const myStats = {
    total:      complaints.length,
    pending:    complaints.filter(c => !['resolved','closed'].includes(c.status)).length,
    resolved:   complaints.filter(c => ['resolved','closed'].includes(c.status)).length,
    active:     complaints.filter(c => c.status === 'investigation').length,
  }

  const recent = complaints.slice(0, 5)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      {/* Header */}
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="page-title">{greeting}, {profile?.full_name?.split(' ')[0]} 👋</h1>
            <p className="text-muted mt-1">Here's an overview of your complaints and activity.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/citizen/file-fir" className="btn-primary gap-2">
              <FilePlus className="w-4 h-4" />
              File New FIR
            </Link>
          </div>
        </div>
      </FadeIn>

      {/* Emergency Banner */}
      <FadeIn delay={0.05}>
        <div className="bg-danger-600 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm">Emergency? Call 100 or 112 immediately</p>
              <p className="text-danger-200 text-xs">For life-threatening emergencies, don't use this portal — call for immediate help.</p>
            </div>
          </div>
          <a href="tel:100" className="btn btn-sm bg-white text-danger-600 font-bold hover:bg-danger-50 flex-shrink-0">
            Call 100
          </a>
        </div>
      </FadeIn>

      {/* Stats */}
      {loading ? <SkeletonStats /> : (
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title="Total FIRs"      value={myStats.total}    icon={FileText}    iconBg="bg-blue-100 dark:bg-blue-900/30"    iconColor="text-blue-600 dark:text-blue-400"    change={5} />
            <StatCard title="Active Cases"    value={myStats.active}   icon={TrendingUp}  iconBg="bg-indigo-100 dark:bg-indigo-900/30" iconColor="text-indigo-600 dark:text-indigo-400" />
            <StatCard title="Pending Review"  value={myStats.pending}  icon={Clock}       iconBg="bg-amber-100 dark:bg-amber-900/30"   iconColor="text-amber-600 dark:text-amber-400" />
            <StatCard title="Resolved Cases"  value={myStats.resolved} icon={CheckCircle2} iconBg="bg-green-100 dark:bg-green-900/30"  iconColor="text-green-600 dark:text-green-400" change={12} />
          </div>
        </FadeIn>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent complaints */}
        <FadeIn delay={0.15} className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-100 dark:border-dark-700">
              <h2 className="section-title">Recent Complaints</h2>
              <Link to="/citizen/complaints" className="text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {loading ? (
              <div className="p-6 space-y-3">
                {[1,2,3].map(i => <SkeletonCard key={i} />)}
              </div>
            ) : recent.length === 0 ? (
              <div className="p-12 text-center">
                <Shield className="w-12 h-12 text-dark-300 dark:text-dark-600 mx-auto mb-3" />
                <p className="font-medium text-dark-900 dark:text-white">No complaints yet</p>
                <p className="text-muted text-sm mt-1">File your first FIR to get started</p>
                <Link to="/citizen/file-fir" className="btn-primary mt-4 inline-flex">
                  <FilePlus className="w-4 h-4 mr-2" /> File FIR
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-dark-100 dark:divide-dark-700">
                {recent.map((c, i) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.05 * i }}
                    className="px-6 py-4 hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-dark-900 dark:text-white text-sm truncate">{c.title}</p>
                          <StatusBadge status={c.status} />
                        </div>
                        <p className="text-xs text-muted mt-0.5">{c.fir_number} • {c.crime_type} • {timeAgo(c.created_at)}</p>
                        <p className="text-sm text-dark-600 dark:text-dark-300 mt-1 truncate">{truncate(c.description, 80)}</p>
                      </div>
                      <Link to={`/citizen/complaints/${c.id}`} className="btn-ghost btn-sm flex-shrink-0">
                        View <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </FadeIn>

        {/* Quick actions */}
        <FadeIn delay={0.2}>
          <div className="space-y-4">
            <div className="card p-5">
              <h2 className="section-title mb-4">Quick Actions</h2>
              <div className="space-y-2">
                {[
                  { label: 'File New FIR',         icon: FilePlus,      path: '/citizen/file-fir',     color: 'text-primary-600' },
                  { label: 'View My Complaints',   icon: FileText,      path: '/citizen/complaints',   color: 'text-indigo-600' },
                  { label: 'Notifications',         icon: Bell,          path: '/citizen/notifications',color: 'text-amber-600' },
                  { label: 'Messages',              icon: MessageCircle, path: '/citizen/complaints',   color: 'text-teal-600' },
                ].map(({ label, icon: Icon, path, color }) => (
                  <Link key={label} to={path}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors group"
                  >
                    <div className={`w-9 h-9 rounded-lg bg-dark-100 dark:bg-dark-700 flex items-center justify-center ${color} group-hover:scale-105 transition-transform`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-sm font-medium text-dark-700 dark:text-dark-200">{label}</span>
                    <ArrowRight className="w-4 h-4 text-dark-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Status guide */}
            <div className="card p-5">
              <h2 className="section-title mb-3">Complaint Status Guide</h2>
              <div className="space-y-2">
                {COMPLAINT_STATUSES.slice(0, 5).map((s) => (
                  <div key={s.value} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                    <span className="text-xs text-dark-600 dark:text-dark-300">{s.label}</span>
                  </div>
                ))}
                <Link to="/citizen/complaints" className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 mt-1">
                  See full guide <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  )
}
