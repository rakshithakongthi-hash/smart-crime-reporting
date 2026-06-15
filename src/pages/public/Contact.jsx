import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react'
import Input, { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'

const schema = z.object({
  name:    z.string().min(2, 'Name required'),
  email:   z.string().email('Invalid email'),
  subject: z.string().min(5, 'Subject required'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
})

export default function Contact() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = () => setTimeout(() => setSent(true), 800)

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-16 bg-white dark:bg-dark-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="page-title text-4xl">Contact Us</h1>
            <p className="text-muted mt-3 max-w-xl mx-auto">Have a question or need support? Reach out to our team.</p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Contact info */}
            <div className="space-y-6">
              {[
                { icon: Phone,  title: 'Phone',    value: '+91 1800-180-0123', sub: 'Mon–Fri, 9am–6pm IST' },
                { icon: Mail,   title: 'Email',    value: 'support@smartcrs.gov.in', sub: 'Reply within 24 hours' },
                { icon: MapPin, title: 'Address',  value: 'Ministry of Home Affairs\nNew Delhi, India 110001', sub: '' },
              ].map(c => (
                <div key={c.title} className="card p-5 flex gap-4">
                  <div className="w-11 h-11 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <c.icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-dark-900 dark:text-white">{c.title}</p>
                    <p className="text-sm text-muted mt-0.5 whitespace-pre-line">{c.value}</p>
                    {c.sub && <p className="text-xs text-muted">{c.sub}</p>}
                  </div>
                </div>
              ))}
              <div className="card p-5 bg-danger-50 dark:bg-danger-900/20 border-danger-200 dark:border-danger-800/30">
                <p className="font-bold text-danger-700 dark:text-danger-400 text-sm">🚨 Emergency?</p>
                <p className="text-danger-600 dark:text-danger-400 text-sm mt-1">Call <strong>100</strong> (Police) or <strong>112</strong> (Unified) immediately.</p>
              </div>
            </div>

            {/* Contact form */}
            <div className="lg:col-span-2 card p-6">
              {sent ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-14 h-14 text-success-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-2">Message Sent!</h3>
                  <p className="text-muted">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <>
                  <h2 className="section-title mb-5">Send us a message</h2>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input label="Your Name" required error={errors.name?.message} {...register('name')} />
                      <Input label="Email" type="email" required error={errors.email?.message} {...register('email')} />
                    </div>
                    <Input label="Subject" required error={errors.subject?.message} {...register('subject')} />
                    <Textarea label="Message" required error={errors.message?.message} placeholder="Describe your query…" className="min-h-[140px]" {...register('message')} />
                    <Button type="submit" variant="primary" icon={Send} size="lg">Send Message</Button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
