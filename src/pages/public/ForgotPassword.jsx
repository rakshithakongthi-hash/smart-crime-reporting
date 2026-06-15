import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Shield, Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

const schema = z.object({ email: z.string().email('Enter a valid email address') })

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email }) => {
    setLoading(true)
    await resetPassword(email)
    setLoading(false)
    setSent(true)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-950 p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Link to="/login" className="inline-flex items-center gap-2 text-sm text-muted hover:text-dark-900 dark:hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to login
        </Link>

        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-6">
          <Shield className="w-6 h-6 text-primary-600" />
        </div>

        {sent ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-16 h-16 bg-success-100 dark:bg-success-500/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-success-600" />
            </div>
            <h2 className="text-2xl font-bold text-dark-900 dark:text-white mb-3">Check your email</h2>
            <p className="text-muted mb-6">
              We've sent a password reset link to your email address. Check your inbox (and spam folder).
            </p>
            <Link to="/login" className="btn-primary w-full justify-center">Back to Login</Link>
          </motion.div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">Forgot password?</h2>
            <p className="text-muted mb-8">Enter your registered email and we'll send a reset link.</p>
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
              <Button type="submit" variant="primary" className="w-full" size="lg" loading={loading} icon={Send}>
                Send Reset Link
              </Button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  )
}
