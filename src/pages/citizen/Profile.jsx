import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Phone, MapPin, Shield, Save, Camera } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Input, { Textarea } from '@/components/ui/Input'
import { RoleBadge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'

const schema = z.object({
  full_name: z.string().min(2, 'Required'),
  phone:     z.string().regex(/^\d{10}$/, 'Enter 10-digit number').optional().or(z.literal('')),
  address:   z.string().optional(),
})

export default function Profile() {
  const { profile, updateProfile, user } = useAuth()
  const toast = useToast()
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { full_name: profile?.full_name, phone: profile?.phone, address: profile?.address },
  })

  useEffect(() => {
    if (profile) reset({ full_name: profile.full_name, phone: profile.phone || '', address: profile.address || '' })
  }, [profile, reset])

  const onSubmit = async (values) => {
    setSaving(true)
    const { error } = await updateProfile(values)
    setSaving(false)
    if (error) toast.error('Update Failed', error.message)
    else toast.success('Profile Updated', 'Your information has been saved.')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">My Profile</h1>
        <p className="text-muted mt-1">Manage your personal information and account settings.</p>
      </div>

      {/* Avatar card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <Avatar name={profile?.full_name} src={profile?.avatar_url} size="2xl" />
            <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white shadow-md hover:bg-primary-700 transition-colors">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h2 className="text-xl font-bold text-dark-900 dark:text-white">{profile?.full_name}</h2>
            <p className="text-muted text-sm">{profile?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <RoleBadge role={profile?.role} />
              <span className="text-xs text-muted">Member since {formatDate(user?.created_at || new Date().toISOString())}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Edit form */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
        <h2 className="section-title mb-5">Personal Information</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name" icon={User} required error={errors.full_name?.message} {...register('full_name')} />
          <div className="form-group">
            <label className="label">Email Address</label>
            <div className="input bg-dark-50 dark:bg-dark-800 opacity-60 cursor-not-allowed flex items-center gap-2">
              <Mail className="w-4 h-4 text-dark-400" />
              <span className="text-sm">{profile?.email}</span>
            </div>
            <p className="text-xs text-muted mt-1">Email cannot be changed. Contact support if needed.</p>
          </div>
          <Input label="Mobile Number" type="tel" icon={Phone} placeholder="10-digit number" error={errors.phone?.message} {...register('phone')} />
          <Textarea label="Address" icon={MapPin} placeholder="Your full address" {...register('address')} />
          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" loading={saving} icon={Save}>Save Changes</Button>
          </div>
        </form>
      </motion.div>

      {/* Security */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6">
        <h2 className="section-title mb-4">Security</h2>
        <div className="flex items-center justify-between py-3 border-b border-dark-100 dark:border-dark-700">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary-600" />
            <div>
              <p className="text-sm font-medium text-dark-900 dark:text-white">Password</p>
              <p className="text-xs text-muted">Change your account password</p>
            </div>
          </div>
          <Button variant="secondary" size="sm">Change</Button>
        </div>
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-success-100 flex items-center justify-center">
              <div className="w-2 h-2 bg-success-500 rounded-full" />
            </div>
            <div>
              <p className="text-sm font-medium text-dark-900 dark:text-white">Session Active</p>
              <p className="text-xs text-muted">You are currently logged in</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
