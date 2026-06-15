// ─── Roles ────────────────────────────────────────────
export const ROLES = {
  CITIZEN: 'citizen',
  POLICE:  'police',
  ADMIN:   'admin',
}

// ─── Complaint Statuses ───────────────────────────────
export const COMPLAINT_STATUSES = [
  { value: 'submitted',    label: 'Submitted',           step: 1 },
  { value: 'under_review', label: 'Under Review',        step: 2 },
  { value: 'assigned',     label: 'Assigned',            step: 3 },
  { value: 'investigation',label: 'Investigation Started',step: 4 },
  { value: 'evidence',     label: 'Evidence Collection', step: 5 },
  { value: 'processing',   label: 'Case Processing',     step: 6 },
  { value: 'resolved',     label: 'Resolved',            step: 7 },
  { value: 'closed',       label: 'Closed',              step: 8 },
]

// ─── Crime Types ──────────────────────────────────────
export const CRIME_TYPES = [
  'Theft',
  'Assault',
  'Fraud',
  'Cyber Crime',
  'Harassment',
  'Missing Person',
  'Property Damage',
  'Robbery',
  'Burglary',
  'Murder',
  'Kidnapping',
  'Drug Offense',
  'Domestic Violence',
  'Sexual Offense',
  'Vandalism',
  'Extortion',
  'Forgery',
  'Hit & Run',
  'Eve Teasing',
  'Other',
]

// ─── Crime Categories ─────────────────────────────────
export const CRIME_CATEGORIES = [
  { value: 'violent',    label: 'Violent Crime' },
  { value: 'property',   label: 'Property Crime' },
  { value: 'cyber',      label: 'Cyber Crime' },
  { value: 'financial',  label: 'Financial Crime' },
  { value: 'missing',    label: 'Missing Person' },
  { value: 'public',     label: 'Public Order' },
  { value: 'domestic',   label: 'Domestic Violence' },
  { value: 'other',      label: 'Other' },
]

// ─── Police Ranks ─────────────────────────────────────
export const POLICE_RANKS = [
  'Constable',
  'Head Constable',
  'Assistant Sub-Inspector (ASI)',
  'Sub-Inspector (SI)',
  'Inspector',
  'Deputy Superintendent of Police (DSP)',
  'Superintendent of Police (SP)',
  'Deputy Inspector General (DIG)',
  'Inspector General (IG)',
  'Additional Director General (ADG)',
  'Director General of Police (DGP)',
]

// ─── Notification Types ───────────────────────────────
export const NOTIFICATION_TYPES = {
  FIR_SUBMITTED:  'fir_submitted',
  FIR_ACCEPTED:   'fir_accepted',
  FIR_ASSIGNED:   'fir_assigned',
  STATUS_CHANGED: 'status_changed',
  CASE_CLOSED:    'case_closed',
  MESSAGE:        'message',
  SYSTEM:         'system',
}

// ─── File Upload Limits ───────────────────────────────
export const FILE_LIMITS = {
  MAX_SIZE_MB:   50,
  MAX_SIZE_BYTES: 50 * 1024 * 1024,
  ALLOWED_IMAGES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_VIDEOS: ['video/mp4', 'video/webm', 'video/avi', 'video/mov'],
  ALLOWED_DOCS:   ['application/pdf', 'application/msword',
                   'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
}

// ─── Chart Colors ─────────────────────────────────────
export const CHART_COLORS = [
  '#1d4ed8', '#f59e0b', '#ef4444', '#22c55e',
  '#8b5cf6', '#06b6d4', '#ec4899', '#f97316',
  '#14b8a6', '#6366f1',
]

// ─── Demo / Seed Data ─────────────────────────────────
export const DEMO_STATS = {
  totalFIRs:      1247,
  activeCases:    389,
  closedCases:    712,
  pendingCases:   146,
  resolutionRate: 71.2,
  avgResolution:  4.3,   // days
}

// ─── Navigation ───────────────────────────────────────
export const CITIZEN_NAV = [
  { label: 'Dashboard',        path: '/citizen/dashboard',  icon: 'LayoutDashboard' },
  { label: 'File FIR',         path: '/citizen/file-fir',   icon: 'FilePlus' },
  { label: 'My Complaints',    path: '/citizen/complaints',  icon: 'FileText' },
  { label: 'Notifications',    path: '/citizen/notifications',icon: 'Bell' },
  { label: 'Profile',          path: '/citizen/profile',    icon: 'User' },
]

export const POLICE_NAV = [
  { label: 'Dashboard',        path: '/police/dashboard',   icon: 'LayoutDashboard' },
  { label: 'Assigned Cases',   path: '/police/cases',       icon: 'FolderOpen' },
  { label: 'Investigation',    path: '/police/investigation',icon: 'Search' },
  { label: 'Analytics',        path: '/police/analytics',   icon: 'BarChart3' },
]

export const ADMIN_NAV = [
  { label: 'Dashboard',        path: '/admin/dashboard',    icon: 'LayoutDashboard' },
  { label: 'User Management',  path: '/admin/users',        icon: 'Users' },
  { label: 'Officers',         path: '/admin/officers',     icon: 'Shield' },
  { label: 'Reports',          path: '/admin/reports',      icon: 'FileBarChart' },
  { label: 'Analytics',        path: '/admin/analytics',    icon: 'TrendingUp' },
  { label: 'Settings',         path: '/admin/settings',     icon: 'Settings' },
]
