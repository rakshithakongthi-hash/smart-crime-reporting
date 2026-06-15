import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Shield, Search, Plus, Edit, Trash2, MoreVertical } from 'lucide-react'
import { RoleBadge } from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import { formatDate } from '@/lib/utils'
import { useToast } from '@/components/ui/Toast'

const INITIAL_USERS = [
  { id: '1', full_name: 'Raj Kumar',      email: 'raj@example.com',    role: 'citizen', phone: '9876543210', created_at: '2024-01-15', status: 'active' },
  { id: '2', full_name: 'Priya Sharma',   email: 'priya@example.com',  role: 'citizen', phone: '9123456789', created_at: '2024-02-20', status: 'active' },
  { id: '3', full_name: 'Amit Singh',     email: 'amit@example.com',   role: 'citizen', phone: '9988776655', created_at: '2024-03-10', status: 'active' },
  { id: '4', full_name: 'Neha Verma',     email: 'neha@example.com',   role: 'citizen', phone: '9765432198', created_at: '2024-04-05', status: 'suspended' },
  { id: '5', full_name: 'SI Sharma',      email: 'sharma@police.gov',  role: 'police',  phone: '9000111222', created_at: '2024-01-10', status: 'active' },
  { id: '6', full_name: 'ASI Kumar',      email: 'kumar@police.gov',   role: 'police',  phone: '9000333444', created_at: '2024-01-12', status: 'active' },
  { id: '7', full_name: 'Inspector Singh',email: 'singh@police.gov',   role: 'police',  phone: '9000555666', created_at: '2024-01-08', status: 'active' },
  { id: '8', full_name: 'System Admin',   email: 'admin@smartcrs.gov', role: 'admin',   phone: '9000000001', created_at: '2024-01-01', status: 'active' },
]

export default function UserManagement() {
  const toast = useToast()
  const [users, setUsers] = useState(INITIAL_USERS)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)

  const filtered = users.filter(u => {
    const q = !search || u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const r = !roleFilter || u.role === roleFilter
    return q && r
  })

  const toggleStatus = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u))
    toast.success('Status Updated', 'User status has been changed.')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="text-muted mt-1">{users.length} registered users on the platform</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Citizens', count: users.filter(u=>u.role==='citizen').length, color: 'text-primary-600', bg: 'bg-primary-50 dark:bg-primary-900/20' },
          { label: 'Officers', count: users.filter(u=>u.role==='police').length,  color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
          { label: 'Admins',   count: users.filter(u=>u.role==='admin').length,   color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        ].map(s => (
          <div key={s.label} className={`card p-4 flex items-center justify-between ${s.bg}`}>
            <p className="text-sm font-medium text-muted">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.count}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-dark-100 dark:border-dark-700">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" className="input pl-10" />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input sm:w-36 bg-white dark:bg-dark-800 cursor-pointer">
            <option value="">All Roles</option>
            <option value="citizen">Citizen</option>
            <option value="police">Police</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-100 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50">
                {['User','Email','Role','Phone','Joined','Status','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-100 dark:divide-dark-700">
              {filtered.map((u, i) => (
                <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="hover:bg-dark-50 dark:hover:bg-dark-800/40 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.full_name} size="sm" />
                      <p className="text-sm font-medium text-dark-900 dark:text-white">{u.full_name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-muted">{u.email}</td>
                  <td className="px-4 py-3.5"><RoleBadge role={u.role} /></td>
                  <td className="px-4 py-3.5 text-sm text-muted">{u.phone}</td>
                  <td className="px-4 py-3.5 text-sm text-muted whitespace-nowrap">{formatDate(u.created_at)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`badge ${u.status === 'active' ? 'badge-green' : 'badge-red'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <button onClick={() => toggleStatus(u.id)} className="btn-ghost btn-sm text-xs">
                      {u.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
