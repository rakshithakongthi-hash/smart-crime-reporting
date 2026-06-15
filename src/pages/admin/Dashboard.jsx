import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Users, Shield, FileText, TrendingUp, CheckCircle2,
  Clock, BarChart3, Download, Settings, AlertTriangle
} from 'lucide-react'
import { StatCard } from '@/components/ui/Card'
import { StatusBadge, RoleBadge } from '@/components/ui/Badge'
import { SkeletonStats } from '@/components/ui/Skeleton'
import { complaintService } from '@/services/complaintService'
import { DEMO_TREND_DATA, DEMO_CRIME_TYPES, DEMO_OFFICER_PERF } from '@/services/aiService'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { CHART_COLORS } from '@/lib/constants'
import { formatDate, complaintsToCSV, downloadAsFile } from '@/lib/utils'

const MOCK_USERS = [
  { id: '1', full_name: 'Raj Kumar',   email: 'raj@example.com', role: 'citizen', created_at: '2024-01-15' },
  { id: '2', full_name: 'Priya Sharma',email: 'priya@example.com',role: 'citizen', created_at: '2024-02-20' },
  { id: '3', full_name: 'SI Sharma',   email: 'sharma@police.gov',role: 'police',  created_at: '2024-01-10' },
  { id: '4', full_name: 'Inspector Singh',email: 'singh@police.gov',role: 'police',created_at: '2024-01-08' },
  { id: '5', full_name: 'Admin User',  email: 'admin@gov.in',    role: 'admin',   created_at: '2024-01-01' },
]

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

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const { data } = await complaintService.getAll({ limit: 100 })
        setComplaints(data || [])
      } catch (err) {
        console.warn('Admin dashboard load error:', err.message)
        setComplaints([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = {
    total:      complaints.length || 1247,
    active:     complaints.filter(c => ['assigned','investigation','evidence','processing'].includes(c.status)).length || 389,
    resolved:   complaints.filter(c => ['resolved','closed'].includes(c.status)).length || 712,
    pending:    complaints.filter(c => ['submitted','under_review'].includes(c.status)).length || 146,
    users:      MOCK_USERS.filter(u => u.role === 'citizen').length,
    officers:   MOCK_USERS.filter(u => u.role === 'police').length,
  }

  const handleExport = () => {
    const csv = complaintsToCSV(complaints)
    downloadAsFile(csv, `complaints-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv')
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="text-muted mt-1">Platform-wide overview and management controls.</p>
          </div>
          <button onClick={handleExport} className="btn-secondary btn-sm gap-2">
            <Download className="w-4 h-4" /> Export Data
          </button>
        </div>
      </FadeIn>

      {/* Stats */}
      {loading ? <SkeletonStats /> : (
        <FadeIn delay={0.05}>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard title="Total FIRs"    value={stats.total}    icon={FileText}    iconBg="bg-blue-100 dark:bg-blue-900/30"    iconColor="text-blue-600"    change={5.2} className="col-span-1" />
            <StatCard title="Active Cases"  value={stats.active}   icon={TrendingUp}  iconBg="bg-indigo-100 dark:bg-indigo-900/30" iconColor="text-indigo-600" />
            <StatCard title="Resolved"      value={stats.resolved} icon={CheckCircle2} iconBg="bg-green-100 dark:bg-green-900/30"  iconColor="text-green-600"   change={12} />
            <StatCard title="Pending"       value={stats.pending}  icon={Clock}       iconBg="bg-amber-100 dark:bg-amber-900/30"   iconColor="text-amber-600" />
            <StatCard title="Citizens"      value={stats.users}    icon={Users}       iconBg="bg-cyan-100 dark:bg-cyan-900/30"     iconColor="text-cyan-600"    change={8} />
            <StatCard title="Officers"      value={stats.officers} icon={Shield}      iconBg="bg-purple-100 dark:bg-purple-900/30" iconColor="text-purple-600" />
          </div>
        </FadeIn>
      )}

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-3 gap-6">
        <FadeIn delay={0.1} className="lg:col-span-2">
          <div className="card p-5">
            <h2 className="section-title mb-4">Monthly Crime Trend</h2>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={DEMO_TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="total"    stroke="#1d4ed8" strokeWidth={2.5} dot={false} name="Total FIRs" />
                <Line type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2.5} dot={false} name="Resolved" />
                <Line type="monotone" dataKey="pending"  stroke="#f59e0b" strokeWidth={2}   dot={false} name="Pending" strokeDasharray="5 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="card p-5">
            <h2 className="section-title mb-4">Crime Distribution</h2>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={DEMO_CRIME_TYPES.slice(0, 6)}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {DEMO_CRIME_TYPES.slice(0, 6).map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </FadeIn>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <FadeIn delay={0.2}>
          <div className="card p-5">
            <h2 className="section-title mb-4">Officer Performance</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={DEMO_OFFICER_PERF} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} width={90} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
                <Bar dataKey="resolved" fill="#1d4ed8" radius={[0,4,4,0]} name="Resolved" />
                <Bar dataKey="assigned" fill="#bfdbfe" radius={[0,4,4,0]} name="Assigned" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </FadeIn>

        {/* Recent users */}
        <FadeIn delay={0.25}>
          <div className="card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-dark-100 dark:border-dark-700">
              <h2 className="section-title">Recent Users</h2>
            </div>
            <div className="divide-y divide-dark-100 dark:divide-dark-700">
              {MOCK_USERS.map((u) => (
                <div key={u.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-sm flex-shrink-0">
                    {u.full_name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-dark-900 dark:text-white truncate">{u.full_name}</p>
                    <p className="text-xs text-muted truncate">{u.email}</p>
                  </div>
                  <RoleBadge role={u.role} />
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Recent Complaints */}
      <FadeIn delay={0.3}>
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-dark-100 dark:border-dark-700">
            <h2 className="section-title">Recent Complaints</h2>
            <span className="text-xs text-muted">{complaints.length} total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-100 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50">
                  {['FIR No.','Title','Crime Type','Status','Risk','Filed'].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-100 dark:divide-dark-700">
                {complaints.slice(0, 8).map((c) => (
                  <tr key={c.id} className="hover:bg-dark-50 dark:hover:bg-dark-800/40 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-primary-600 dark:text-primary-400">{c.fir_number}</td>
                    <td className="px-4 py-3 text-sm text-dark-900 dark:text-white max-w-[180px]"><p className="truncate">{c.title}</p></td>
                    <td className="px-4 py-3 text-sm text-muted">{c.crime_type}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-xs font-bold text-danger-600">{c.risk_score || 50}</td>
                    <td className="px-4 py-3 text-sm text-muted whitespace-nowrap">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </FadeIn>
    </div>
  )
}
