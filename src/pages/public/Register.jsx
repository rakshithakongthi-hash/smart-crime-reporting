import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod' 
import { z } from 'zod'
import { motion } from 'framer-motion'
import {
  Shield, Mail, Lock, Eye, EyeOff, User, Phone,
  AlertCircle, CheckCircle2, UserPlus
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { isDemoMode } from '@/lib/supabase'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { ROLES } from '@/lib/constants'

const schema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email:    z.string().email('Invalid email address'),
  phone:    z.string()
    .transform(val => val.replace(/\s/g, ''))
    .refine(val => /^[6-9]\d{9}$/.test(val), 'Enter a valid 10-digit Indian mobile number'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
  role:     z.enum([ROLES.CITIZEN, ROLES.POLICE]),
  terms:    z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

const STRENGTHS = [
  { test: (p) => p.length >= 8,        label: 'At least 8 characters' },
  { test: (p) => /[A-Z]/.test(p),      label: 'One uppercase letter' },
  { test: (p) => /[0-9]/.test(p),      label: 'One number' },
  { test: (p) => /[^A-Za-z0-9]/.test(p), label: 'One special character' },
]

export default function Register() {
  const { signUp, error: authError } = useAuth()
  const navigate = useNavigate()
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [schemaError, setSchemaError] = useState(false)

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: ROLES.CITIZEN },
  })

  const passwordVal = watch('password', '')
  const roleVal     = watch('role')
  const strengthChecks = STRENGTHS.map(s => ({ ...s, passed: s.test(passwordVal) }))
  const strengthCount  = strengthChecks.filter(s => s.passed).length

  const onSubmit = async (values) => {
    setLoading(true)
    setSchemaError(false)
    const { error } = await signUp({
      email:    values.email,
      password: values.password,
      fullName: values.fullName,
      phone:    values.phone,
      role:     values.role,
    })
    setLoading(false)
    if (error?.code === 'SCHEMA_NOT_APPLIED' || error?.message === 'SCHEMA_NOT_APPLIED') {
      setSchemaError(true)
      return
    }
    if (!error) {
      if (isDemoMode()) {
        const redirect = values.role === ROLES.POLICE ? '/police/dashboard' : '/citizen/dashboard'
        navigate(redirect)
      } else {
        setSuccess(true)
      }
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-950 p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-success-100 dark:bg-success-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-success-600" />
          </div>
          <h2 className="text-2xl font-bold text-dark-900 dark:text-white mb-3">Account Created!</h2>
          <p className="text-muted mb-6">
            A confirmation email has been sent. Please verify your email address before logging in.
          </p>
          <Link to="/login" className="btn-primary btn-lg">Go to Login</Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-5/12 hero-gradient flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-white font-bold text-xl">Smart CRS</span>
          </Link>
        </div>
        <div className="relative z-10 space-y-4">
          <h1 className="text-3xl font-extrabold text-white">
            Join India's<br />Smart Crime<br />Reporting Network
          </h1>
          <div className="space-y-3">
            {[
              'File FIRs online 24/7',
              'Track your case in real-time',
              'Secure & encrypted submissions',
              'Connect directly with officers',
            ].map((t) => (
              <div key={t} className="flex items-center gap-2.5 text-navy-200 text-sm">
                <CheckCircle2 className="w-4 h-4 text-success-400 flex-shrink-0" />
                {t}
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-navy-400 text-sm">© {new Date().getFullYear()} Government of India</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white dark:bg-dark-950 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg py-8"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-dark-900 dark:text-white">Create account</h2>
            <p className="text-muted mt-1">Register to start using Smart CRS</p>
          </div>

          {/* Schema setup error panel */}
          {schemaError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 rounded-xl border border-amber-300 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/20 overflow-hidden"
            >
              <div className="flex items-start gap-3 p-4">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-amber-800 dark:text-amber-300 text-sm">Database schema not applied</p>
                  <p className="text-amber-700 dark:text-amber-400 text-xs mt-1">
                    Your Supabase project exists but the tables haven't been created yet.
                    Follow these steps to fix it:
                  </p>
                  <ol className="mt-2 space-y-1 text-xs text-amber-700 dark:text-amber-400 list-decimal list-inside">
                    <li>Open your <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="font-semibold underline">Supabase Dashboard</a></li>
                    <li>Select your project → <strong>SQL Editor</strong></li>
                    <li>Click <strong>New query</strong></li>
                    <li>Copy & paste the contents of <code className="bg-amber-100 dark:bg-amber-800/40 px-1 rounded">supabase/schema.sql</code> from this project</li>
                    <li>Click <strong>Run</strong> — then try registering again</li>
                  </ol>
                  <p className="mt-2 text-xs text-amber-600 dark:text-amber-500">
                    Or use the{' '}
                    <Link to="/login" className="font-semibold underline">Demo accounts on the Sign In page</Link>{' '}
                    to explore the app without a database.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* General auth error */}
          {authError && !schemaError && (
            <div className="mb-4 p-3.5 bg-danger-50 dark:bg-danger-900/20 rounded-xl border border-danger-200 dark:border-danger-800/30 flex items-start gap-2.5 text-danger-700 dark:text-danger-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p>{authError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Role selector */}
            <div className="form-group">
              <label className="label">Register as <span className="text-danger-500">*</span></label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: ROLES.CITIZEN, label: 'Citizen',       icon: User,   color: 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' },
                  { value: ROLES.POLICE,  label: 'Police Officer', icon: Shield, color: 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300' },
                ].map(({ value, label, icon: Icon, color }) => (
                  <label key={value} className={`cursor-pointer border-2 rounded-xl p-3 flex items-center gap-2.5 transition-all ${roleVal === value ? color : 'border-dark-200 dark:border-dark-700'}`}>
                    <input type="radio" value={value} {...register('role')} className="sr-only" />
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm font-semibold">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" type="text" icon={User} placeholder="Your full name" error={errors.fullName?.message} required {...register('fullName')} />
              <Input label="Mobile Number" type="tel" icon={Phone} placeholder="10-digit number" error={errors.phone?.message} required {...register('phone')} />
            </div>

            <Input label="Email Address" type="email" icon={Mail} placeholder="you@example.com" error={errors.email?.message} required {...register('email')} />

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Password */}
              <div className="form-group">
                <label className="label">Password <span className="text-danger-500">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                  <input type={showPwd ? 'text' : 'password'} placeholder="Min 8 chars" className={`input pl-10 pr-10 ${errors.password ? 'input-error' : ''}`} {...register('password')} />
                  <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-400">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="error-msg"><AlertCircle className="w-3.5 h-3.5" />{errors.password.message}</p>}
                {/* Strength */}
                {passwordVal && (
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1">
                      {[1,2,3,4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strengthCount ? ['bg-danger-500','bg-warning-500','bg-accent-500','bg-success-500'][strengthCount-1] : 'bg-dark-200 dark:bg-dark-700'}`} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <Input label="Confirm Password" type="password" icon={Lock} placeholder="Re-enter password" error={errors.confirmPassword?.message} required {...register('confirmPassword')} />
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <input type="checkbox" id="terms" {...register('terms')} className="mt-0.5 h-4 w-4 rounded border-dark-300 text-primary-600 focus:ring-primary-500" />
              <label htmlFor="terms" className="text-sm text-dark-600 dark:text-dark-300">
                I agree to the{' '}
                <a href="#" className="text-primary-600 dark:text-primary-400 hover:underline">Terms of Service</a>
                {' '}and{' '}
                <a href="#" className="text-primary-600 dark:text-primary-400 hover:underline">Privacy Policy</a>
              </label>
            </div>
            {errors.terms && <p className="error-msg"><AlertCircle className="w-3.5 h-3.5" />{errors.terms.message}</p>}

            <Button type="submit" variant="primary" className="w-full" size="lg" loading={loading} icon={UserPlus}>
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
