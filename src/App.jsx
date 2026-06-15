import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { ToastProvider } from '@/components/ui/Toast'
import { PrivateRoute, RoleRoute, PublicRoute } from '@/routes/index'
import { ROLES } from '@/lib/constants'
import DashboardLayout from '@/components/layout/DashboardLayout'

// Public pages
import Home         from '@/pages/public/Home'
import Login        from '@/pages/public/Login'
import Register     from '@/pages/public/Register'
import ForgotPassword from '@/pages/public/ForgotPassword'

// Citizen pages
import CitizenDashboard from '@/pages/citizen/Dashboard'
import FileFIR          from '@/pages/citizen/FileFIR'
import ComplaintHistory  from '@/pages/citizen/ComplaintHistory'
import Notifications    from '@/pages/citizen/Notifications'
import Profile          from '@/pages/citizen/Profile'

// Police pages
import PoliceDashboard   from '@/pages/police/Dashboard'
import PoliceAnalytics  from '@/pages/police/Analytics'

// Admin pages
import AdminDashboard    from '@/pages/admin/Dashboard'
import UserManagement    from '@/pages/admin/UserManagement'
import OfficerManagement from '@/pages/admin/OfficerManagement'
import Reports           from '@/pages/admin/Reports'
import SystemAnalytics   from '@/pages/admin/SystemAnalytics'
import AdminSettings     from '@/pages/admin/Settings'

// Public detail pages
import About   from '@/pages/public/About'
import Contact from '@/pages/public/Contact'

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-950">
      <div className="text-center">
        <h1 className="text-8xl font-black text-primary-600 mb-4">404</h1>
        <p className="text-2xl font-bold text-dark-900 dark:text-white mb-2">Page Not Found</p>
        <p className="text-muted mb-6">The page you're looking for doesn't exist.</p>
        <a href="/" className="btn-primary">Go Home</a>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* Public routes */}
              <Route element={<PublicRoute />}>
                <Route path="/login"           element={<Login />} />
                <Route path="/register"        element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>

              {/* Public (always accessible) */}
              <Route path="/"        element={<Home />} />
              <Route path="/about"   element={<About />} />
              <Route path="/contact" element={<Contact />} />

              {/* Citizen routes */}
              <Route element={<RoleRoute roles={[ROLES.CITIZEN]} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/citizen/dashboard"    element={<CitizenDashboard />} />
                  <Route path="/citizen/file-fir"     element={<FileFIR />} />
                  <Route path="/citizen/complaints"   element={<ComplaintHistory />} />
                  <Route path="/citizen/notifications"element={<Notifications />} />
                  <Route path="/citizen/profile"      element={<Profile />} />
                </Route>
              </Route>

              {/* Police routes */}
              <Route element={<RoleRoute roles={[ROLES.POLICE]} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/police/dashboard"    element={<PoliceDashboard />} />
                  <Route path="/police/cases"        element={<PoliceDashboard />} />
                  <Route path="/police/investigation"element={<PoliceDashboard />} />
                  <Route path="/police/analytics"    element={<PoliceAnalytics />} />
                  <Route path="/police/profile"      element={<Profile />} />
                </Route>
              </Route>

              {/* Admin routes */}
              <Route element={<RoleRoute roles={[ROLES.ADMIN]} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users"     element={<UserManagement />} />
                  <Route path="/admin/officers"  element={<OfficerManagement />} />
                  <Route path="/admin/reports"   element={<Reports />} />
                  <Route path="/admin/analytics" element={<SystemAnalytics />} />
                  <Route path="/admin/settings"  element={<AdminSettings />} />
                  <Route path="/admin/profile"   element={<Profile />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
