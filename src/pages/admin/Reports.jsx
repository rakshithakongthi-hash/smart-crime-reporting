import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FileText, Download, Calendar, Filter, FileBarChart } from 'lucide-react'
import { complaintService } from '@/services/complaintService'
import { StatusBadge } from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { formatDate, complaintsToCSV, downloadAsFile } from '@/lib/utils'
import { COMPLAINT_STATUSES, CRIME_TYPES } from '@/lib/constants'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { DEMO_CRIME_TYPES } from '@/services/aiService'
import { CHART_COLORS } from '@/lib/constants'

export default function Reports() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [crimeFilter, setCrimeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const { data } = await complaintService.getAll({ limit: 200 })
        setComplaints(data || [])
      } catch (err) {
        console.warn('Reports load error:', err.message)
        setComplaints([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = complaints.filter(c => {
    const d = new Date(c.incident_date)
    const from = dateFrom ? new Date(dateFrom) : null
    const to   = dateTo   ? new Date(dateTo)   : null
    const inDate = (!from || d >= from) && (!to || d <= to)
    const matchCrime  = !crimeFilter  || c.crime_type === crimeFilter
    const matchStatus = !statusFilter || c.status === statusFilter
    return inDate && matchCrime && matchStatus
  })

  const handleExport = () => {
    const csv = complaintsToCSV(filtered)
    downloadAsFile(csv, `report-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="text-muted mt-1">Generate and export detailed crime reports.</p>
        </div>
        <Button variant="primary" icon={Download} onClick={handleExport}>
          Export to CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="card p-5">
        <h2 className="section-title mb-4">Report Filters</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="form-group">
            <label className="label">Date From</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label className="label">Date To</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label className="label">Crime Type</label>
            <select value={crimeFilter} onChange={e => setCrimeFilter(e.target.value)} className="input bg-white dark:bg-dark-800 cursor-pointer">
              <option value="">All Types</option>
              {CRIME_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="label">Status</label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input bg-white dark:bg-dark-800 cursor-pointer">
              <option value="">All Statuses</option>
              {COMPLAINT_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
        <p className="text-sm text-muted mt-3">Showing <span className="font-semibold text-dark-900 dark:text-white">{filtered.length}</span> records matching filters</p>
      </div>

      {/* Chart */}
      <div className="card p-5">
        <h2 className="section-title mb-4">Crime Type Distribution</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={DEMO_CRIME_TYPES}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} angle={-20} textAnchor="end" height={50} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }} />
            <Bar dataKey="value" radius={[6,6,0,0]} name="Complaints">
              {DEMO_CRIME_TYPES.map((_, i) => (
                <rect key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-100 dark:border-dark-700 flex items-center gap-2">
          <FileBarChart className="w-5 h-5 text-primary-600" />
          <h2 className="section-title">Filtered Complaints</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-100 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50">
                {['FIR No.','Title','Crime Type','Location','Date','Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-100 dark:divide-dark-700">
              {filtered.slice(0, 20).map((c) => (
                <tr key={c.id} className="hover:bg-dark-50 dark:hover:bg-dark-800/40 transition-colors">
                  <td className="px-4 py-3 text-xs font-mono text-primary-600 dark:text-primary-400">{c.fir_number}</td>
                  <td className="px-4 py-3 text-sm text-dark-900 dark:text-white max-w-[180px]"><p className="truncate">{c.title}</p></td>
                  <td className="px-4 py-3 text-sm text-muted">{c.crime_type}</td>
                  <td className="px-4 py-3 text-sm text-muted max-w-[140px]"><p className="truncate">{c.location}</p></td>
                  <td className="px-4 py-3 text-sm text-muted whitespace-nowrap">{formatDate(c.incident_date)}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 20 && (
            <p className="text-center py-3 text-sm text-muted border-t border-dark-100 dark:border-dark-700">
              Showing 20 of {filtered.length}. Export CSV to see all records.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
