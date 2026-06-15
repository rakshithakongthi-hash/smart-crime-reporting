import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3, MapPin, TrendingUp, Brain, Target, Clock,
  AlertTriangle, Thermometer, Activity, RefreshCw
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts'
import {
  DEMO_TREND_DATA, DEMO_CRIME_TYPES, DEMO_HOTSPOTS,
  DEMO_OFFICER_PERF, generateHeatmapPoints
} from '@/services/aiService'
import { CHART_COLORS } from '@/lib/constants'
import { getRiskColor } from '@/lib/utils'
import { cn } from '@/lib/utils'

const HOURLY_DATA = Array.from({ length: 24 }, (_, i) => ({
  hour: `${String(i).padStart(2,'0')}:00`,
  crimes: Math.floor(Math.random() * 30 + (i >= 20 || i <= 4 ? 20 : i >= 8 && i <= 18 ? 10 : 5)),
}))

const WEEKDAY_DATA = [
  { day: 'Sun', crimes: 42 }, { day: 'Mon', crimes: 28 }, { day: 'Tue', crimes: 31 },
  { day: 'Wed', crimes: 35 }, { day: 'Thu', crimes: 29 }, { day: 'Fri', crimes: 48 }, { day: 'Sat', crimes: 55 },
]

const PREDICTION_DATA = [
  ...DEMO_TREND_DATA,
  { month: 'Jul 24', total: 158, resolved: 112, pending: 46, predicted: true },
  { month: 'Aug 24', total: 165, resolved: 118, pending: 47, predicted: true },
]

function AIInsightCard({ icon: Icon, label, value, sublabel, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0', color)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-muted text-sm">{label}</p>
        <p className="text-xl font-bold text-dark-900 dark:text-white">{value}</p>
        {sublabel && <p className="text-xs text-muted mt-0.5">{sublabel}</p>}
      </div>
    </div>
  )
}

export default function SystemAnalytics() {
  const [activeTab, setActiveTab] = useState('overview')

  const tabs = [
    { id: 'overview',   label: 'Overview',        icon: BarChart3 },
    { id: 'patterns',   label: 'Crime Patterns',  icon: Activity },
    { id: 'prediction', label: 'AI Prediction',   icon: Brain },
    { id: 'hotspots',   label: 'Hotspots',        icon: MapPin },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">AI Crime Analytics</h1>
          <p className="text-muted mt-1">Advanced crime pattern analysis, hotspot detection, and predictive insights.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-success-50 dark:bg-success-900/20 rounded-xl border border-success-200 dark:border-success-800/30">
          <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse" />
          <span className="text-success-700 dark:text-success-400 text-sm font-medium">AI Engine Active</span>
        </div>
      </div>

      {/* AI Insights */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AIInsightCard icon={TrendingUp} label="Predicted Next Month" value="158 FIRs" sublabel="+10.5% trend" color="bg-primary-600" />
        <AIInsightCard icon={Thermometer} label="Avg Risk Score" value="54/100" sublabel="Medium overall" color="bg-amber-500" />
        <AIInsightCard icon={Clock} label="Peak Crime Hour" value="10 PM – 2 AM" sublabel="Night crimes elevated" color="bg-danger-600" />
        <AIInsightCard icon={Target} label="Top Hotspot" value="Connaught Place" sublabel="67 incidents" color="bg-indigo-600" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-dark-100 dark:bg-dark-800 rounded-2xl overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
              activeTab === t.id
                ? 'bg-white dark:bg-dark-900 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-muted hover:text-dark-900 dark:hover:text-white',
            )}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h2 className="section-title mb-4">Crime Type Distribution</h2>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={DEMO_CRIME_TYPES} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                    {DEMO_CRIME_TYPES.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card p-5">
              <h2 className="section-title mb-4">Top Crime Hotspots</h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={DEMO_HOTSPOTS} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis type="category" dataKey="location" tick={{ fontSize: 11, fill: '#64748b' }} width={110} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#1d4ed8" radius={[0,6,6,0]} name="Incidents" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Patterns Tab */}
      {activeTab === 'patterns' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h2 className="section-title mb-4">Crimes by Hour of Day</h2>
              <p className="text-xs text-muted mb-3">Peak activity: 9 PM – 3 AM</p>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={HOURLY_DATA}>
                  <defs>
                    <linearGradient id="crimeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#64748b' }} interval={3} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
                  <Area type="monotone" dataKey="crimes" stroke="#1d4ed8" strokeWidth={2.5} fill="url(#crimeGrad)" name="Crimes" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="card p-5">
              <h2 className="section-title mb-4">Crimes by Day of Week</h2>
              <p className="text-xs text-muted mb-3">Weekend spike visible on Fri–Sat</p>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={WEEKDAY_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
                  <Bar dataKey="crimes" fill="#f59e0b" radius={[6,6,0,0]} name="Crimes" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Prediction Tab */}
      {activeTab === 'prediction' && (
        <div className="space-y-6">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">AI Crime Trend Prediction</h2>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-dashed border-primary-400" />
                <span className="text-xs text-muted">= AI Predicted</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={PREDICTION_DATA}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }}
                  formatter={(value, name, props) => [props.payload?.predicted ? `${value} (predicted)` : value, name]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="total" stroke="#1d4ed8" strokeWidth={2.5} fill="url(#totalGrad)" name="Total FIRs" strokeDasharray={(d) => d?.predicted ? '6 3' : undefined} />
                <Line type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2} dot={false} name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800/30 flex gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700 dark:text-amber-400">
                <strong>AI Prediction:</strong> Crime volume expected to rise 10.5% next month. Consider deploying additional officers to Connaught Place and Karol Bagh during evening hours (8 PM–2 AM).
              </p>
            </div>
          </div>

          {/* Risk score table */}
          <div className="card">
            <div className="px-5 py-4 border-b border-dark-100 dark:border-dark-700">
              <h2 className="section-title">Area Risk Scores</h2>
            </div>
            <div className="divide-y divide-dark-100 dark:divide-dark-700">
              {DEMO_HOTSPOTS.map((h, i) => {
                const score = Math.max(20, 90 - i * 10)
                return (
                  <div key={h.location} className="flex items-center justify-between px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-muted w-4">{i+1}</span>
                      <div>
                        <p className="text-sm font-medium text-dark-900 dark:text-white">{h.location}</p>
                        <p className="text-xs text-muted">{h.count} incidents</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2 bg-dark-100 dark:bg-dark-700 rounded-full overflow-hidden">
                        <div className={cn('h-full rounded-full', score >= 80 ? 'bg-danger-500' : score >= 60 ? 'bg-amber-500' : 'bg-success-500')} style={{ width: `${score}%` }} />
                      </div>
                      <span className={cn('text-sm font-bold w-12 text-right', getRiskColor(score))}>{score}/100</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Hotspots Tab */}
      {activeTab === 'hotspots' && (
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="section-title mb-2">Crime Hotspot Map</h2>
            <p className="text-xs text-muted mb-4">Interactive map showing crime density across Delhi NCR. Darker red = higher crime concentration.</p>
            <div className="h-96 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-dark-800 dark:to-dark-900 rounded-2xl relative overflow-hidden">
              {/* Simulated heatmap visualization */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-full h-full">
                  {/* Mock city grid */}
                  <div className="absolute inset-0 opacity-20 dark:opacity-10">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div key={i} style={{ position: 'absolute', left: `${i * 10}%`, top: 0, bottom: 0, width: 1, background: '#1d4ed8' }} />
                    ))}
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div key={i} style={{ position: 'absolute', top: `${i * 10}%`, left: 0, right: 0, height: 1, background: '#1d4ed8' }} />
                    ))}
                  </div>
                  {/* Hotspot blobs */}
                  {[
                    { x: 48, y: 45, size: 80, intensity: 0.7, label: 'Connaught Place', count: 67 },
                    { x: 52, y: 65, size: 60, intensity: 0.55, label: 'Karol Bagh', count: 54 },
                    { x: 55, y: 70, size: 55, intensity: 0.5, label: 'Lajpat Nagar', count: 48 },
                    { x: 30, y: 25, size: 50, intensity: 0.45, label: 'Rohini', count: 43 },
                    { x: 20, y: 60, size: 45, intensity: 0.38, label: 'Dwarka', count: 38 },
                    { x: 70, y: 50, size: 35, intensity: 0.3, label: 'Noida', count: 28 },
                  ].map((spot, i) => (
                    <div
                      key={i}
                      className="absolute"
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                    >
                      <div
                        className="rounded-full animate-pulse-slow"
                        style={{
                          width: spot.size,
                          height: spot.size,
                          background: `radial-gradient(circle, rgba(239,68,68,${spot.intensity}) 0%, rgba(239,68,68,0) 70%)`,
                        }}
                      />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                        <p className="text-xs font-bold text-dark-900 dark:text-white whitespace-nowrap bg-white/80 dark:bg-dark-800/80 px-2 py-0.5 rounded-lg backdrop-blur-sm">{spot.label}</p>
                        <p className="text-xs text-danger-600 font-semibold">{spot.count}</p>
                      </div>
                    </div>
                  ))}
                  {/* Legend */}
                  <div className="absolute bottom-3 right-3 bg-white/90 dark:bg-dark-800/90 backdrop-blur-sm rounded-xl p-3 border border-dark-200 dark:border-dark-700">
                    <p className="text-xs font-semibold text-dark-700 dark:text-dark-200 mb-2">Crime Density</p>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 rounded-full" style={{ background: 'linear-gradient(to right, rgba(239,68,68,0.1), rgba(239,68,68,0.9))' }} />
                    </div>
                    <div className="flex justify-between text-xs text-muted mt-1">
                      <span>Low</span><span>High</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
