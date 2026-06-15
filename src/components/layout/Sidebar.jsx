import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, FilePlus, FileText, Bell, User, FolderOpen,
  Search, BarChart3, Users, Shield, FileBarChart, TrendingUp,
  Settings, LogOut, ChevronLeft, X
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import Avatar from '@/components/ui/Avatar'
import { CITIZEN_NAV, POLICE_NAV, ADMIN_NAV } from '@/lib/constants'

const ICON_MAP = {
  LayoutDashboard, FilePlus, FileText, Bell, User, FolderOpen,
  Search, BarChart3, Users, Shield, FileBarChart, TrendingUp, Settings,
}

function NavItem({ item, onClick }) {
  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      className={({ isActive }) =>
        cn(isActive ? 'sidebar-link-active' : 'sidebar-link-inactive')
      }
    >
      {({ isActive }) => {
        const Icon = ICON_MAP[item.icon]
        return (
          <>
            {Icon && <Icon className="w-4.5 h-4.5 flex-shrink-0" />}
            <span className="truncate">{item.label}</span>
            {isActive && (
              <motion.span
                layoutId="active-pill"
                className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70"
              />
            )}
          </>
        )
      }}
    </NavLink>
  )
}

export default function Sidebar({ open, onClose }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const navItems =
    profile?.role === 'admin'  ? ADMIN_NAV   :
    profile?.role === 'police' ? POLICE_NAV  :
                                 CITIZEN_NAV

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const roleColors = {
    citizen: 'bg-primary-600',
    police:  'bg-indigo-600',
    admin:   'bg-purple-600',
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-dark-100 dark:border-dark-700/60">
        <div className="flex items-center gap-2.5">
          <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', roleColors[profile?.role] || 'bg-primary-600')}>
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-dark-900 dark:text-white leading-none">Smart CRS</p>
            <p className="text-xs text-muted capitalize">{profile?.role} Panel</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Profile card */}
      <div className="p-4">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-50 dark:bg-dark-800/60">
          <Avatar name={profile?.full_name} src={profile?.avatar_url} size="md" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-dark-900 dark:text-white truncate">{profile?.full_name || 'User'}</p>
            <p className="text-xs text-muted truncate">{profile?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-2 space-y-0.5">
        <p className="text-xs font-semibold text-muted uppercase tracking-wider px-3 py-2 mt-1">Menu</p>
        {navItems.map((item) => (
          <NavItem key={item.path} item={item} onClick={() => window.innerWidth < 1024 && onClose()} />
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-dark-100 dark:border-dark-700/60 space-y-1">
        <NavLink
          to={`/${profile?.role}/profile`}
          className={({ isActive }) =>
            cn(isActive ? 'sidebar-link-active' : 'sidebar-link-inactive')
          }
        >
          <User className="w-4 h-4" />
          <span>Profile</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="sidebar-link sidebar-link-inactive text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-900/20 w-full"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col fixed top-16 left-0 bottom-0 w-64 bg-white dark:bg-dark-900 border-r border-dark-200 dark:border-dark-700 transition-transform duration-300 z-30',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/50 z-40 top-16"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="lg:hidden fixed top-16 left-0 bottom-0 w-72 bg-white dark:bg-dark-900 border-r border-dark-200 dark:border-dark-700 z-50 flex flex-col"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
