import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Tailwind class merger utility */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/** Generate FIR number: FIR-YYYY-XXXXXX */
export function generateFIRNumber() {
  const year = new Date().getFullYear()
  const random = Math.floor(100000 + Math.random() * 900000)
  return `FIR-${year}-${random}`
}

/** Format date to readable string */
export function formatDate(date, opts = {}) {
  if (!date) return 'N/A'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...opts,
  }).format(new Date(date))
}

/** Format date + time */
export function formatDateTime(date) {
  if (!date) return 'N/A'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

/** Relative time: "2 hours ago" */
export function timeAgo(date) {
  if (!date) return ''
  const diff = Date.now() - new Date(date).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins < 1)   return 'Just now'
  if (mins < 60)  return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7)   return `${days}d ago`
  return formatDate(date)
}

/** Truncate long text */
export function truncate(str, n = 80) {
  if (!str) return ''
  return str.length > n ? str.slice(0, n) + '…' : str
}

/** Get initials from full name */
export function getInitials(name = '') {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

/** Capitalize first letter */
export function capitalize(str = '') {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/** Format file size */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/** Sleep utility */
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Clamp number between min and max */
export function clamp(num, min, max) {
  return Math.min(Math.max(num, min), max)
}

/** Get status color class */
export function getStatusColor(status) {
  const map = {
    submitted:    'badge-blue',
    under_review: 'badge-amber',
    assigned:     'badge-purple',
    investigation:'badge bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    evidence:     'badge bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
    processing:   'badge-amber',
    resolved:     'badge-green',
    closed:       'badge-gray',
  }
  return map[status] || 'badge-gray'
}

/** Get risk score color */
export function getRiskColor(score) {
  if (score >= 80) return 'text-danger-600 dark:text-danger-400'
  if (score >= 60) return 'text-warning-600 dark:text-warning-400'
  if (score >= 40) return 'text-accent-600 dark:text-accent-400'
  return 'text-success-600 dark:text-success-400'
}

/** Get risk label */
export function getRiskLabel(score) {
  if (score >= 80) return 'Critical'
  if (score >= 60) return 'High'
  if (score >= 40) return 'Medium'
  return 'Low'
}

/** Download text as file */
export function downloadAsFile(content, filename, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Convert complaints to CSV */
export function complaintsToCSV(complaints) {
  const headers = ['FIR Number', 'Title', 'Crime Type', 'Status', 'Location', 'Date', 'Risk Score']
  const rows = complaints.map((c) => [
    c.fir_number,
    `"${c.title}"`,
    c.crime_type,
    c.status,
    `"${c.location}"`,
    formatDate(c.incident_date),
    c.risk_score,
  ])
  return [headers, ...rows].map((r) => r.join(',')).join('\n')
}
