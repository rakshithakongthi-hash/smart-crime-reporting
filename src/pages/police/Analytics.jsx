import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Clock, Target, AlertTriangle } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { DEMO_TREND_DATA, DEMO_CRIME_TYPES, DEMO_HOTSPOTS } from '@/services/aiService'
import { CHART_COLORS } from '@/lib/constants'
import { StatCard } from '@/components/ui/Card'
import { Link } from 'react-router-dom'

export default function PoliceAnalytics() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Crime Analytics</h1>
        <p className="text-muted mt-1">AI-powered crime analysis and trends in your jurisdiction.</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Cases This Month" value="143"   icon={BarChart3}  iconBg="bg-blue-100 dark:bg-blue-900/30"    iconColor="text-blue-600"    change={11.7} />
        <StatCard title="Resolution Rate"   value="71%"  icon={Target}     iconBg="bg-green-100 dark:bg-green-900/30"   iconColor="text-green-600"   change={4} />
        <StatCard title="Avg Resolution"    value="4.3d" icon={Clock}      iconBg="bg-amber-100 dark:bg-amber-900/30"   iconColor="text-amber-600" />
        <StatCard title="High Risk Areas"   value="3"    icon={AlertTriangle} iconBg="bg-red-100 dark:bg-red-900/30"   iconColor="text-red-600" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="section-title mb-4">Monthly Trend</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={DEMO_TREND_DATA}>
              <defs>
                <linearGradient id="totalArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="total" stroke="#1d4ed8" strokeWidth={2.5} fill="url(#totalArea)" name="Total" />
              <Area type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2} fill="transparent" name="Resolved" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="section-title mb-4">Top Hotspot Areas</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={DEMO_HOTSPOTS.slice(0, 6)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis type="category" dataKey="location" tick={{ fontSize: 11, fill: '#64748b' }} width={110} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
              <Bar dataKey="count" fill="#ef4444" radius={[0,6,6,0]} name="Incidents" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">AI Insight</h2>
          <span className="badge-green">Active</span>
        </div>
        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800/30 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-700 dark:text-amber-400">
            <strong>AI Alert:</strong> Crime volume in <strong>Connaught Place</strong> has increased 23% this week. Consider increasing patrol presence between 8 PM – 2 AM. Theft is the primary category (67 incidents).
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Link to="/admin/analytics" className="text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium">
            View Full Analytics →
          </Link>
        </div>
      </div>
    </div>
  )
}
