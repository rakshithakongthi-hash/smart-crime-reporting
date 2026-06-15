import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import {
  User, MapPin, Calendar, FileText, Upload, CheckCircle2,
  ChevronRight, ChevronLeft, X, Image, Film, File as FileIcon,
  AlertTriangle, Shield
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { complaintService } from '@/services/complaintService'
import { notificationService } from '@/services/notificationService'
import { calculateRiskScore } from '@/services/aiService'
import { useToast } from '@/components/ui/Toast'
import Button from '@/components/ui/Button'
import Input, { Textarea, Select } from '@/components/ui/Input'
import { CRIME_TYPES, CRIME_CATEGORIES } from '@/lib/constants'
import { formatFileSize } from '@/lib/utils'

const steps = [
  { id: 1, label: 'Personal Info',    icon: User },
  { id: 2, label: 'Incident Details', icon: Calendar },
  { id: 3, label: 'Crime Info',       icon: Shield },
  { id: 4, label: 'Witnesses',        icon: User },
  { id: 5, label: 'Evidence',         icon: Upload },
]

const schema1 = z.object({
  full_name: z.string().min(2, 'Required'),
  email:     z.string().email('Invalid email'),
  phone:     z.string().regex(/^\d{10}$/, 'Enter 10-digit number'),
  address:   z.string().min(10, 'Please provide your full address'),
})
const schema2 = z.object({
  incident_date: z.string().min(1, 'Required'),
  incident_time: z.string().min(1, 'Required'),
  location:      z.string().min(5, 'Provide incident location'),
})
const schema3 = z.object({
  crime_type:     z.string().min(1, 'Select crime type'),
  crime_category: z.string().min(1, 'Select category'),
  title:          z.string().min(5, 'Provide a brief title'),
  description:    z.string().min(30, 'Description must be at least 30 characters'),
})
const schema4 = z.object({
  witness_name:    z.string().optional(),
  witness_contact: z.string().optional(),
  witness_details: z.string().optional(),
})

const schemas = [null, schema1, schema2, schema3, schema4, null]

function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
      {steps.map((s, i) => {
        const done    = currentStep > s.id
        const active  = currentStep === s.id
        const Icon    = s.icon
        return (
          <div key={s.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                done   ? 'bg-success-500 text-white' :
                active ? 'bg-primary-600 text-white shadow-glow-blue' :
                         'bg-dark-100 dark:bg-dark-800 text-dark-400'
              }`}>
                {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
              </div>
              <span className={`text-xs font-medium whitespace-nowrap ${active ? 'text-primary-600 dark:text-primary-400' : 'text-muted'}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 flex-1 mx-2 mb-5 transition-colors ${done ? 'bg-success-400' : 'bg-dark-200 dark:bg-dark-700'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function EvidenceDropzone({ files, setFiles }) {
  const onDrop = useCallback((accepted) => {
    setFiles(prev => [...prev, ...accepted.map(f => Object.assign(f, { preview: URL.createObjectURL(f) }))])
  }, [setFiles])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [], 'application/pdf': [], 'application/msword': [] },
    maxSize: 50 * 1024 * 1024,
  })

  const getIcon = (type) => {
    if (type.startsWith('image/')) return <Image className="w-5 h-5 text-primary-500" />
    if (type.startsWith('video/')) return <Film className="w-5 h-5 text-purple-500" />
    return <FileIcon className="w-5 h-5 text-amber-500" />
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          isDragActive ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-dark-200 dark:border-dark-700 hover:border-primary-400 hover:bg-dark-50 dark:hover:bg-dark-800/50'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className={`w-10 h-10 mx-auto mb-3 ${isDragActive ? 'text-primary-500' : 'text-dark-400'}`} />
        <p className="font-medium text-dark-900 dark:text-white">
          {isDragActive ? 'Drop files here…' : 'Drag & drop evidence files'}
        </p>
        <p className="text-muted text-sm mt-1">or click to browse</p>
        <p className="text-xs text-muted mt-2">Images, Videos, PDFs • Max 50MB each</p>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-dark-50 dark:bg-dark-800 rounded-xl">
              {getIcon(f.type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-900 dark:text-white truncate">{f.name}</p>
                <p className="text-xs text-muted">{formatFileSize(f.size)}</p>
              </div>
              {f.type.startsWith('image/') && (
                <img src={f.preview} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" alt="" />
              )}
              <button onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))} className="p-1 hover:bg-dark-200 dark:hover:bg-dark-700 rounded-lg text-dark-400">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function FileFIR() {
  const { profile } = useAuth()
  const navigate    = useNavigate()
  const toast       = useToast()
  const [step, setStep]     = useState(1)
  const [formData, setFormData] = useState({})
  const [files, setFiles]   = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted]   = useState(null)

  const currentSchema = schemas[step]
  const { register, handleSubmit, formState: { errors }, trigger } = useForm({
    resolver: currentSchema ? zodResolver(currentSchema) : undefined,
    defaultValues: {
      full_name: profile?.full_name || '',
      email:     profile?.email    || '',
      phone:     profile?.phone    || '',
      address:   profile?.address  || '',
    },
  })

  const handleNext = async (values) => {
    setFormData(prev => ({ ...prev, ...values }))
    if (step < 5) {
      setStep(s => s + 1)
    } else {
      await handleFinalSubmit({ ...formData, ...values })
    }
  }

  const handleFinalSubmit = async (allData) => {
    setSubmitting(true)
    try {
      const complaintPayload = {
        title:          allData.title,
        description:    allData.description,
        crime_type:     allData.crime_type,
        crime_category: allData.crime_category,
        location:       allData.location,
        incident_date:  allData.incident_date,
        incident_time:  allData.incident_time,
        witness_name:   allData.witness_name || null,
        witness_contact:allData.witness_contact || null,
        witness_details:allData.witness_details || null,
        risk_score:     calculateRiskScore(allData),
      }

      const { data, error } = await complaintService.create(complaintPayload, profile?.id)
      if (error) throw error

      // Upload evidence files
      for (const file of files) {
        await complaintService.uploadEvidence(data.id, file)
      }

      // Create notification
      await notificationService.create({
        userId: profile?.id,
        title: 'FIR Submitted Successfully',
        body:  `Your FIR ${data.fir_number} has been submitted and is under review.`,
        type:  'fir_submitted',
      })

      setSubmitted(data)
      toast.success('FIR Submitted!', `FIR number: ${data.fir_number}`)
    } catch (err) {
      toast.error('Submission Failed', err.message || 'Please try again')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-8 text-center"
        >
          <div className="w-20 h-20 bg-success-100 dark:bg-success-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-success-600" />
          </div>
          <h2 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">FIR Submitted Successfully!</h2>
          <p className="text-muted mb-6">Your complaint has been registered and will be reviewed by the concerned authorities.</p>
          <div className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-5 mb-6 text-left space-y-3">
            <div className="flex justify-between">
              <span className="text-muted text-sm">FIR Number</span>
              <span className="font-bold text-primary-600 dark:text-primary-400">{submitted.fir_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted text-sm">Status</span>
              <span className="badge-blue">Submitted</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted text-sm">Crime Type</span>
              <span className="font-medium text-dark-900 dark:text-white text-sm">{submitted.crime_type}</span>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <Button variant="primary" onClick={() => navigate('/citizen/complaints')}>
              Track Complaint
            </Button>
            <Button variant="secondary" onClick={() => { setSubmitted(null); setStep(1); setFiles([]) }}>
              File Another
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="page-title">File FIR Online</h1>
        <p className="text-muted mt-1">Complete all 5 steps to submit your complaint</p>
      </div>

      <div className="card p-6">
        <StepIndicator currentStep={step} />

        <AnimatePresence mode="wait">
          <motion.form
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleSubmit(handleNext)}
          >
            {/* Step 1: Personal Info */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h2 className="section-title mb-1">Personal Information</h2>
                  <p className="text-muted text-sm">Your contact details (pre-filled from profile)</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="Full Name" required error={errors.full_name?.message} {...register('full_name')} />
                  <Input label="Email Address" type="email" required error={errors.email?.message} {...register('email')} />
                  <Input label="Mobile Number" type="tel" required error={errors.phone?.message} placeholder="10-digit" {...register('phone')} />
                </div>
                <Textarea label="Residential Address" required error={errors.address?.message} placeholder="Door no., Street, City, State, PIN" {...register('address')} />
              </div>
            )}

            {/* Step 2: Incident Details */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h2 className="section-title mb-1">Incident Details</h2>
                  <p className="text-muted text-sm">When and where did the incident occur?</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="Incident Date" type="date" required error={errors.incident_date?.message} max={new Date().toISOString().split('T')[0]} {...register('incident_date')} />
                  <Input label="Incident Time" type="time" required error={errors.incident_time?.message} {...register('incident_time')} />
                </div>
                <Input label="Incident Location" required icon={MapPin} placeholder="Street, Area, City, State" error={errors.location?.message} {...register('location')} />
                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800/30 flex gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    Provide the most precise location possible. This helps officers respond quickly.
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Crime Type */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="section-title mb-1">Crime Information</h2>
                  <p className="text-muted text-sm">Describe the nature of the crime</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Select label="Crime Type" required options={CRIME_TYPES} placeholder="Select crime type" error={errors.crime_type?.message} {...register('crime_type')} />
                  <Select label="Crime Category" required options={CRIME_CATEGORIES} placeholder="Select category" error={errors.crime_category?.message} {...register('crime_category')} />
                </div>
                <Input label="Brief Title" required placeholder="e.g., Mobile phone stolen at market" error={errors.title?.message} {...register('title')} />
                <Textarea
                  label="Detailed Description"
                  required
                  placeholder="Describe what happened in detail — include names, vehicle numbers, descriptions of suspects if known…"
                  error={errors.description?.message}
                  className="min-h-[140px]"
                  {...register('description')}
                />
              </div>
            )}

            {/* Step 4: Witnesses */}
            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <h2 className="section-title mb-1">Witness Details (Optional)</h2>
                  <p className="text-muted text-sm">If there were any witnesses to the incident, please provide their details.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="Witness Name" placeholder="Full name" {...register('witness_name')} />
                  <Input label="Witness Contact" placeholder="Phone number or email" {...register('witness_contact')} />
                </div>
                <Textarea label="Witness Statement" placeholder="What did the witness see or hear?" {...register('witness_details')} />
                <p className="text-xs text-muted">Witness information is confidential and will only be shared with the investigating officer.</p>
              </div>
            )}

            {/* Step 5: Evidence */}
            {step === 5 && (
              <div className="space-y-4">
                <div>
                  <h2 className="section-title mb-1">Upload Evidence (Optional)</h2>
                  <p className="text-muted text-sm">Upload photos, videos, or documents related to the incident.</p>
                </div>
                <EvidenceDropzone files={files} setFiles={setFiles} />
                <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-800/30">
                  <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2">Review before submitting:</h3>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">Title</span>
                      <span className="font-medium text-dark-800 dark:text-dark-200 text-right max-w-[60%] truncate">{formData.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Crime Type</span>
                      <span className="font-medium text-dark-800 dark:text-dark-200">{formData.crime_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Incident Date</span>
                      <span className="font-medium text-dark-800 dark:text-dark-200">{formData.incident_date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Evidence Files</span>
                      <span className="font-medium text-dark-800 dark:text-dark-200">{files.length} file(s)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t border-dark-100 dark:border-dark-700">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStep(s => s - 1)}
                disabled={step === 1}
                icon={ChevronLeft}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                className="min-w-[120px]"
              >
                {step === 5 ? (submitting ? 'Submitting…' : 'Submit FIR') : 'Continue'}
                {step < 5 && <ChevronRight className="w-4 h-4" />}
              </Button>
            </div>
          </motion.form>
        </AnimatePresence>
      </div>
    </div>
  )
}
