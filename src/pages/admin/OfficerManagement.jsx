import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Shield, Search, Plus, Phone, Star, MapPin, CheckCircle2
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { POLICE_RANKS } from '@/lib/constants'
import { useToast } from '@/components/ui/Toast'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input, { Select } from '@/components/ui/Input'

const INITIAL_OFFICERS = [
  { id: '1', name: 'Inspector Rajesh Singh',  rank: 'Inspector', station: 'Connaught Place PS', badge: 'DL-1201', phone: '9000111222', cases: 40, resolved: 35, rating: 4.8 },
  { id: '2', name: 'SI Pradeep Sharma',        rank: 'Sub-Inspector (SI)', station: 'Karol Bagh PS', badge: 'DL-1342', phone: '9000333444', cases: 30, resolved: 24, rating: 4.5 },
  { id: '3', name: 'ASI Mohan Kumar',           rank: 'Assistant Sub-Inspector (ASI)', station: 'Rohini PS', badge: 'DL-2109', phone: '9000555666', cases: 25, resolved: 18, rating: 4.2 },
  { id: '4', name: 'HC Suresh Patel',           rank: 'Head Constable', station: 'Dwarka PS', badge: 'DL-3081', phone: '9000777888', cases: 28, resolved: 22, rating: 4.4 },
  { id: '5', name: 'SI Kavita Verma',           rank: 'Sub-Inspector (SI)', station: 'Lajpat Nagar PS', badge: 'DL-1567', phone: '9000999000', cases: 22, resolved: 17, rating: 4.6 },
]

export default function OfficerManagement() {
  const toast = useToast()
  const [officers, setOfficers] = useState(INITIAL_OFFICERS)
  const [search, setSearch] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [newOfficer, setNewOfficer] = useState({ name: '', rank: '', station: '', badge: '', phone: '' })

  const filtered = officers.filter(o =>
    !search ||
    o.name.toLowerCase().includes(search.toLowerCase()) ||
    o.station.toLowerCase().includes(search.toLowerCase()) ||
    o.badge.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = () => {
    if (!newOfficer.name || !newOfficer.rank || !newOfficer.station) {
      toast.error('Validation Error', 'Name, rank, and station are required.')
      return
    }
    setOfficers(prev => [...prev, {
      ...newOfficer,
      id: String(Date.now()),
      cases: 0, resolved: 0, rating: 0,
    }])
    setAddOpen(false)
    setNewOfficer({ name: '', rank: '', station: '', badge: '', phone: '' })
    toast.success('Officer Added', `${newOfficer.name} has been added.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">Officer Management</h1>
          <p className="text-muted mt-1">{officers.length} officers registered on the platform</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>Add Officer</Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, station, badge…" className="input pl-10" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((o, i) => {
          const rate = o.cases > 0 ? Math.round((o.resolved / o.cases) * 100) : 0
          return (
            <motion.div key={o.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card-hover p-5">
              <div className="flex items-start gap-4 mb-4">
                <Avatar name={o.name} size="lg" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-dark-900 dark:text-white truncate">{o.name}</p>
                  <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">{o.rank}</p>
                  <Badge variant="gray" className="mt-1 text-xs">{o.badge}</Badge>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{o.station}</span>
                </div>
                <div className="flex items-center gap-2 text-muted">
                  <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{o.phone}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-dark-100 dark:border-dark-700 grid grid-cols-3 text-center">
                <div><p className="text-lg font-bold text-dark-900 dark:text-white">{o.cases}</p><p className="text-xs text-muted">Cases</p></div>
                <div><p className="text-lg font-bold text-success-600">{o.resolved}</p><p className="text-xs text-muted">Resolved</p></div>
                <div>
                  <div className="flex items-center justify-center gap-1">
                    <p className="text-lg font-bold text-accent-600">{o.rating || rate + '%'}</p>
                    {o.rating > 0 && <Star className="w-3.5 h-3.5 text-accent-500 fill-accent-500" />}
                  </div>
                  <p className="text-xs text-muted">Rating</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Add Officer Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Officer" size="md">
        <div className="space-y-4">
          <Input label="Full Name" required value={newOfficer.name} onChange={e => setNewOfficer(p => ({ ...p, name: e.target.value }))} />
          <Select
            label="Rank" required
            options={POLICE_RANKS}
            placeholder="Select rank"
            value={newOfficer.rank}
            onChange={e => setNewOfficer(p => ({ ...p, rank: e.target.value }))}
          />
          <Input label="Police Station" required value={newOfficer.station} onChange={e => setNewOfficer(p => ({ ...p, station: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Badge Number" value={newOfficer.badge} onChange={e => setNewOfficer(p => ({ ...p, badge: e.target.value }))} />
            <Input label="Phone" type="tel" value={newOfficer.phone} onChange={e => setNewOfficer(p => ({ ...p, phone: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={handleAdd} icon={Plus}>Add Officer</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
