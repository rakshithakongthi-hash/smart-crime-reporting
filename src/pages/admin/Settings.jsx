import { motion } from 'framer-motion'
import { Settings, Shield, Bell, Database, Globe, Lock } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import Button from '@/components/ui/Button'

export default function AdminSettings() {
  const { isDark, toggleTheme } = useTheme()

  const sections = [
    {
      title: 'Appearance',
      icon: Globe,
      items: [
        { label: 'Dark Mode', desc: 'Toggle dark/light theme', action: <button onClick={toggleTheme} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isDark ? 'bg-primary-600' : 'bg-dark-300'}`}><span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform mx-1 ${isDark ? 'translate-x-5' : 'translate-x-0'}`} /></button> },
      ],
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        { label: 'Email Notifications', desc: 'Send email on FIR status changes', action: <span className="badge-green">Enabled</span> },
        { label: 'In-App Alerts',       desc: 'Real-time push notifications',    action: <span className="badge-green">Enabled</span> },
      ],
    },
    {
      title: 'Security',
      icon: Lock,
      items: [
        { label: 'Row Level Security', desc: 'Supabase RLS policies active',    action: <span className="badge-green">Active</span> },
        { label: 'JWT Authentication', desc: 'Secure token-based auth enabled', action: <span className="badge-green">Active</span> },
        { label: 'Audit Logging',      desc: 'All actions logged for review',   action: <span className="badge-green">Active</span> },
      ],
    },
    {
      title: 'Database',
      icon: Database,
      items: [
        { label: 'Supabase Connection', desc: import.meta.env.VITE_SUPABASE_URL?.includes('placeholder') ? 'Demo mode — no Supabase configured' : 'Connected to Supabase', action: <span className={import.meta.env.VITE_SUPABASE_URL?.includes('placeholder') ? 'badge-amber' : 'badge-green'}>{import.meta.env.VITE_SUPABASE_URL?.includes('placeholder') ? 'Demo' : 'Connected'}</span> },
      ],
    },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">System Settings</h1>
        <p className="text-muted mt-1">Manage platform configuration and preferences.</p>
      </div>

      {sections.map((section, i) => (
        <motion.div key={section.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-dark-100 dark:border-dark-700">
            <section.icon className="w-5 h-5 text-primary-600" />
            <h2 className="section-title">{section.title}</h2>
          </div>
          <div className="divide-y divide-dark-100 dark:divide-dark-700">
            {section.items.map(item => (
              <div key={item.label} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="text-sm font-medium text-dark-900 dark:text-white">{item.label}</p>
                  <p className="text-xs text-muted mt-0.5">{item.desc}</p>
                </div>
                {item.action}
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      <div className="card p-6">
        <h2 className="section-title mb-4 text-danger-600 dark:text-danger-400">Danger Zone</h2>
        <div className="p-4 bg-danger-50 dark:bg-danger-900/20 rounded-xl border border-danger-200 dark:border-danger-800/30">
          <p className="text-sm font-medium text-danger-700 dark:text-danger-400">Clear all demo data</p>
          <p className="text-xs text-danger-600 dark:text-danger-500 mt-1 mb-3">This will remove all mock complaints and reset to factory defaults. Cannot be undone.</p>
          <Button variant="danger" size="sm">Clear Demo Data</Button>
        </div>
      </div>
    </div>
  )
}
