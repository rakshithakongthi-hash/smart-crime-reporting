import { Link } from 'react-router-dom'
import { Shield, Phone, Mail, MapPin, Facebook, Twitter, Linkedin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-white">Smart CRS</p>
                <p className="text-xs text-navy-300">Crime Reporting System</p>
              </div>
            </div>
            <p className="text-navy-300 text-sm leading-relaxed">
              A secure, modern platform for filing FIRs and connecting citizens with law enforcement agencies across India.
            </p>
            <div className="flex items-center gap-3 mt-4">
              {[Facebook, Twitter, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg bg-navy-800 hover:bg-primary-600 flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <p className="font-semibold text-white mb-4">Quick Links</p>
            <ul className="space-y-2">
              {[
                { label: 'Home', path: '/' },
                { label: 'File FIR', path: '/citizen/file-fir' },
                { label: 'Track Complaint', path: '/citizen/complaints' },
                { label: 'About Us', path: '/about' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-navy-300 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <p className="font-semibold text-white mb-4">Services</p>
            <ul className="space-y-2 text-navy-300 text-sm">
              <li>Online FIR Registration</li>
              <li>Complaint Status Tracking</li>
              <li>Evidence Submission</li>
              <li>Crime Analytics</li>
              <li>Real-time Chat</li>
              <li>Emergency Reporting</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="font-semibold text-white mb-4">Contact</p>
            <ul className="space-y-3">
              {[
                { icon: Phone, text: '+91 1800-180-0123' },
                { icon: Mail, text: 'support@smartcrs.gov.in' },
                { icon: MapPin, text: 'New Delhi, India 110001' },
              ].map(({ icon: Icon, text }, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-navy-300">
                  <Icon className="w-4 h-4 mt-0.5 text-primary-400 flex-shrink-0" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 p-3 bg-danger-600/20 rounded-xl border border-danger-500/30">
              <p className="text-xs font-semibold text-danger-300">Emergency Helpline</p>
              <p className="text-2xl font-bold text-white mt-0.5">100</p>
              <p className="text-xs text-navy-300">Police • 112 Unified</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-navy-400">
            © {new Date().getFullYear()} Smart Crime Reporting System. Government of India.
          </p>
          <div className="flex items-center gap-4 text-sm text-navy-400">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">RTI</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
