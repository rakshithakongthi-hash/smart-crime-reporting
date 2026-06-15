import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield, FileText, Search, Bell, BarChart3, Lock,
  ArrowRight, CheckCircle2, Users, Clock, Award,
  Phone, Zap, Globe, ChevronRight
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { DEMO_STATS } from '@/lib/constants'

const FEATURES = [
  { icon: FileText,  title: 'Online FIR Registration', desc: 'File First Information Reports from anywhere, anytime without visiting a police station.', color: 'bg-blue-500' },
  { icon: Search,    title: 'Real-Time Tracking',       desc: 'Track your complaint status through every investigation stage with live updates.', color: 'bg-indigo-500' },
  { icon: Shield,    title: 'Secure & Encrypted',       desc: 'Military-grade encryption protects your data and identity at every step.', color: 'bg-purple-500' },
  { icon: Bell,      title: 'Instant Notifications',    desc: 'Receive SMS, email and in-app alerts at every status change.', color: 'bg-pink-500' },
  { icon: BarChart3, title: 'AI Crime Analytics',       desc: 'Advanced AI detects crime patterns and predicts hotspots to improve law enforcement.', color: 'bg-orange-500' },
  { icon: Lock,      title: 'Role-Based Access',        desc: 'Citizens, officers, and admins each have secure, tailored dashboards.', color: 'bg-teal-500' },
]

const STATS = [
  { label: 'FIRs Filed',       value: '1,247+', icon: FileText },
  { label: 'Cases Resolved',   value: '71.2%',  icon: CheckCircle2 },
  { label: 'Citizens Served',  value: '4,800+', icon: Users },
  { label: 'Avg Resolution',   value: '4.3 days', icon: Clock },
]

const STEPS = [
  { step: '01', title: 'Register & Login', desc: 'Create your account securely with email or Google sign-in.' },
  { step: '02', title: 'File Your FIR', desc: 'Complete the guided form, upload evidence, and submit your complaint.' },
  { step: '03', title: 'Track Progress', desc: 'Monitor your complaint through every stage and communicate with officers.' },
]

function FadeIn({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* ── HERO ── */}
      <section className="hero-gradient min-h-[90vh] flex items-center relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-hero-pattern opacity-30" />
        {/* Glow orbs */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent-500/15 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/90 text-sm font-medium mb-6">
                  <Zap className="w-4 h-4 text-accent-400" />
                  Government of India — Digital Police Portal
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                  Report Crime.
                  <br />
                  <span className="text-gradient">Seek Justice.</span>
                  <br />
                  Stay Safe.
                </h1>
                <p className="text-lg text-navy-200 max-w-xl mb-8 leading-relaxed">
                  India's most advanced Smart Crime Reporting System. File FIRs online, track investigations in real time, and connect securely with law enforcement.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/register" className="btn-accent btn-lg group">
                    File FIR Now
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link to="/login" className="btn btn-lg bg-white/10 text-white border border-white/20 hover:bg-white/20">
                    Track Complaint
                  </Link>
                </div>
                <div className="flex items-center gap-6 mt-10">
                  <div className="flex -space-x-2">
                    {['R', 'P', 'A', 'S'].map((l, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 border-2 border-navy-900 flex items-center justify-center text-white text-xs font-bold">
                        {l}
                      </div>
                    ))}
                  </div>
                  <p className="text-navy-200 text-sm">
                    <span className="text-white font-semibold">4,800+</span> citizens registered
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Stats card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 space-y-4">
                <p className="text-white font-semibold text-lg flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-accent-400" />
                  Live Platform Stats
                </p>
                {STATS.map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex items-center justify-between p-4 bg-white/10 rounded-2xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                        <s.icon className="w-5 h-5 text-white" />
                      </div>
                      <p className="text-navy-200 text-sm">{s.label}</p>
                    </div>
                    <p className="text-white font-bold text-xl">{s.value}</p>
                  </motion.div>
                ))}
                <div className="p-4 bg-danger-600/30 rounded-2xl border border-danger-500/30 flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-xs">Emergency Helpline</p>
                    <p className="text-3xl font-black text-white">100</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-danger-500 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 bg-white dark:bg-dark-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-sm font-medium mb-4">
              <Globe className="w-4 h-4" />
              Platform Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-white mb-4">
              Everything you need to report safely
            </h2>
            <p className="text-muted max-w-xl mx-auto">
              Built on enterprise-grade infrastructure with state-of-the-art security and AI capabilities.
            </p>
          </FadeIn>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <FadeIn key={f.title} delay={i * 0.07}>
                <div className="card-hover p-6 group">
                  <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-dark-900 dark:text-white mb-2">{f.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-20 bg-dark-50 dark:bg-dark-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-900 dark:text-white mb-4">How it works</h2>
            <p className="text-muted">File your complaint in under 5 minutes</p>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((s, i) => (
              <FadeIn key={s.step} delay={i * 0.1} className="relative">
                <div className="card p-6 text-center relative">
                  <div className="w-16 h-16 rounded-2xl bg-primary-600 text-white text-2xl font-black flex items-center justify-center mx-auto mb-4">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-dark-900 dark:text-white text-lg mb-2">{s.title}</h3>
                  <p className="text-muted text-sm">{s.desc}</p>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-10 -right-4 z-10">
                    <ChevronRight className="w-8 h-8 text-primary-300" />
                  </div>
                )}
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-16 bg-gradient-to-r from-primary-700 to-navy-900">
        <FadeIn className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to file your complaint?</h2>
          <p className="text-primary-200 mb-8">Join thousands of citizens who trust Smart CRS for secure, transparent crime reporting.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="btn-accent btn-lg">
              Register Now — It's Free
            </Link>
            <Link to="/contact" className="btn btn-lg bg-white/10 text-white border border-white/20 hover:bg-white/20">
              Contact Support
            </Link>
          </div>
        </FadeIn>
      </section>

      <Footer />
    </div>
  )
}
