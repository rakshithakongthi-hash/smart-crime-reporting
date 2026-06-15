import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Shield, Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { ROLES } from '@/lib/constants'

const schema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const DEMO_ACCOUNTS = [
  { label: 'Citizen Demo',       role: ROLES.CITIZEN, color: 'bg-blue-500' },
  { label: 'Police Officer Demo', role: ROLES.POLICE,  color: 'bg-indigo-500' },
  { label: 'Admin Demo',          role: ROLES.ADMIN,   color: 'bg-purple-500' },
]

export default function Login() {
  const { signIn, signInWithGoogle, demoLogin, error: authError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const from = location.state?.from?.pathname || null

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (values) => {
    setLoading(true)
    const { error } = await signIn(values)
    setLoading(false)
    if (!error) navigate(from || '/citizen/dashboard')
  }

  const handleGoogle = async () => {
    setGoogleLoading(true)
    await signInWithGoogle()
    setGoogleLoading(false)
  }

  const handleDemo = (role) => {
    demoLogin(role)
    const redirect = role === ROLES.ADMIN ? '/admin/dashboard' : role === ROLES.POLICE ? '/police/dashboard' : '/citizen/dashboard'
    navigate(redirect)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 hero-gradient flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-64 h-64 bg-accent-400/15 rounded-full blur-3xl" />
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-white font-bold text-xl">Smart CRS</span>
          </Link>
        </div>
        <div className="relative z-10">
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Welcome back to<br />
            <span className="text-gradient">India's #1</span><br />
            Crime Reporting Portal
          </h1>
          <p className="text-navy-200 text-lg">
            Secure. Transparent. Available 24/7.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {[
              { label: 'FIRs Filed', value: '1,247+' },
              { label: 'Cases Resolved', value: '71.2%' },
              { label: 'Active Officers', value: '380+' },
              { label: 'States Covered', value: '28' },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-4 border border-white/10">
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-navy-300 text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-navy-400 text-sm">© {new Date().getFullYear()} Government of India</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white dark:bg-dark-950">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-dark-900 dark:text-white text-lg">Smart CRS</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-dark-900 dark:text-white">Sign in</h2>
            <p className="text-muted mt-1">Enter your credentials to access your account</p>
          </div>

          {/* Demo quick-login */}
          <div className="mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-2xl border border-primary-100 dark:border-primary-800/30">
            <p className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-3">
              🚀 Quick Demo Access (No Supabase needed)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map(({ label, role, color }) => (
                <button
                  key={role}
                  onClick={() => handleDemo(role)}
                  className={`${color} text-white text-xs font-semibold rounded-xl py-2.5 px-2 hover:opacity-90 transition-opacity text-center leading-tight`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 my-5">
            <div className="divider flex-1" />
            <span className="text-xs text-muted font-medium">OR SIGN IN WITH EMAIL</span>
            <div className="divider flex-1" />
          </div>

          {/* Error */}
          {authError && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3.5 bg-danger-50 dark:bg-danger-900/20 rounded-xl border border-danger-200 dark:border-danger-800/30 flex items-center gap-2.5 text-danger-700 dark:text-danger-400 text-sm"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {authError}
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              icon={Mail}
              placeholder="you@example.com"
              error={errors.email?.message}
              required
              {...register('email')}
            />

            <div className="form-group">
              <label className="label">Password <span className="text-danger-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`input pl-10 pr-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password')}
                />
                <button type="button" onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 transition-colors">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="error-msg"><AlertCircle className="w-3.5 h-3.5" />{errors.password.message}</p>}
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" className="w-full" size="lg" loading={loading} icon={LogIn}>
              Sign In
            </Button>
          </form>

          {/* Google */}
          <button
            onClick={handleGoogle}
            disabled={googleLoading}
            className="mt-3 w-full flex items-center justify-center gap-3 btn-secondary py-3 rounded-xl"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {googleLoading ? 'Redirecting…' : 'Continue with Google'}
          </button>

          <p className="text-center text-sm text-muted mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
              Create one now
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
