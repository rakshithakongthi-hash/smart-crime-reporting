import { motion } from 'framer-motion'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Shield, Users, Globe, Award, Target, Eye } from 'lucide-react'

export default function About() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="hero-gradient py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Shield className="w-9 h-9 text-white" />
              </div>
              <h1 className="text-4xl font-extrabold text-white mb-4">About Smart CRS</h1>
              <p className="text-navy-200 text-lg max-w-2xl mx-auto">
                India's premier digital crime reporting platform, empowering citizens and law enforcement with cutting-edge technology.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Mission / Vision */}
        <section className="py-16 bg-white dark:bg-dark-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: Target, title: 'Our Mission', color: 'bg-primary-600', text: 'To make crime reporting accessible, transparent, and efficient for every Indian citizen through technology.' },
                { icon: Eye,    title: 'Our Vision',  color: 'bg-indigo-600',  text: 'A safer India where every citizen can easily report crimes and trust the law enforcement process.' },
                { icon: Award,  title: 'Our Values',  color: 'bg-amber-500',   text: 'Transparency, security, accessibility, and continuous improvement guided by citizen feedback.' },
              ].map((item, i) => (
                <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="card p-6 text-center">
                  <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <item.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-bold text-dark-900 dark:text-white text-lg mb-2">{item.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{item.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 bg-primary-600">
          <div className="max-w-5xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { value: '1,247+', label: 'FIRs Filed' },
                { value: '28',     label: 'States Covered' },
                { value: '380+',   label: 'Officers' },
                { value: '71.2%',  label: 'Resolution Rate' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-4xl font-black text-white">{s.value}</p>
                  <p className="text-primary-200 text-sm mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
