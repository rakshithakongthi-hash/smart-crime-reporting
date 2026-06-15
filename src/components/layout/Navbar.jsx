import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield, Bell, Sun, Moon, Menu, LogOut, User,
  ChevronDown, Search
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import Avatar from '@/components/ui/Avatar'
import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import NotificationCenter from '@/components/notifications/NotificationCenter'

export default function Navbar({ onMenuToggle, sidebarOpen }) {
  const { profile, signOut, isAuthenticated } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const dashboardPath =
    profile?.role === 'admin'  ? '/admin/dashboard' :
    profile?.role === 'police' ? '/police/dashboard' :
                                 '/citizen/dashboard'

  return (
    <nav className="nav-glass sticky top-0 z-40 h-16 flex items-center px-4 gap-4">
      {/* Logo */}
      <Link to={isAuthenticated ? dashboardPath : '/'} className="flex items-center gap-2.5 flex-shrink-0">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-glow-blue">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-dark-900 dark:text-white text-base hidden sm:block leading-tight">
          Smart<span className="text-primary-600"> CRS</span>
        </span>
      </Link>

      {/* Sidebar toggle (dashboard pages) */}
      {isAuthenticated && (
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-600 dark:text-dark-300 transition-colors ml-1"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      <div className="flex-1" />

      {/* Right controls */}
      <div className="flex items-center gap-1.5">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-600 dark:text-dark-300 transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {isAuthenticated ? (
          <>
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-600 dark:text-dark-300 transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full animate-pulse" />
              </button>
              {notifOpen && (
                <NotificationCenter onClose={() => setNotifOpen(false)} />
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
              >
                <Avatar name={profile?.full_name} src={profile?.avatar_url} size="sm" />
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-dark-900 dark:text-white leading-none">{profile?.full_name || 'User'}</p>
                  <p className="text-xs text-muted capitalize">{profile?.role}</p>
                </div>
                <ChevronDown className={cn('w-4 h-4 text-dark-400 transition-transform hidden md:block', profileOpen && 'rotate-180')} />
              </button>

              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-dark-800 rounded-xl shadow-elevation border border-dark-200 dark:border-dark-700 overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-dark-100 dark:border-dark-700">
                    <p className="font-semibold text-dark-900 dark:text-white text-sm truncate">{profile?.full_name}</p>
                    <p className="text-xs text-muted truncate">{profile?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link
                      to={`/${profile?.role}/profile`}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-700 text-sm text-dark-700 dark:text-dark-200 transition-colors w-full"
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-danger-50 dark:hover:bg-danger-900/20 text-sm text-danger-600 dark:text-danger-400 transition-colors w-full"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn-primary btn-sm">Register</Link>
          </div>
        )}
      </div>
    </nav>
  )
}
