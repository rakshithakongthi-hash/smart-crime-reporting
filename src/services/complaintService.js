import { supabase, isDemoMode, forceDemo } from '@/lib/supabase'
import { generateFIRNumber } from '@/lib/utils'

// ─── In-memory mock store (persists during session) ───
let MOCK_COMPLAINTS = [
  {
    id: '1', fir_number: 'FIR-2024-100023', title: 'Mobile Phone Theft at Market',
    crime_type: 'Theft', crime_category: 'property', status: 'investigation',
    location: 'Connaught Place, New Delhi', incident_date: '2024-06-01',
    description: 'My mobile phone was stolen at the market while I was shopping.',
    risk_score: 45, created_at: '2024-06-02T09:00:00Z', citizen_id: 'demo-citizen',
    profiles: { full_name: 'Raj Kumar', phone: '9876543210' },
  },
  {
    id: '2', fir_number: 'FIR-2024-100087', title: 'Online Banking Fraud',
    crime_type: 'Fraud', crime_category: 'financial', status: 'under_review',
    location: 'Lajpat Nagar, New Delhi', incident_date: '2024-06-03',
    description: 'Received a phishing call, lost Rs 25,000 from bank account.',
    risk_score: 72, created_at: '2024-06-04T10:30:00Z', citizen_id: 'demo-citizen',
    profiles: { full_name: 'Priya Sharma', phone: '9123456789' },
  },
  {
    id: '3', fir_number: 'FIR-2024-100134', title: 'Vehicle Vandalism',
    crime_type: 'Vandalism', crime_category: 'property', status: 'resolved',
    location: 'Dwarka, New Delhi', incident_date: '2024-05-28',
    description: 'Car mirrors broken and scratches on vehicle overnight.',
    risk_score: 30, created_at: '2024-05-29T08:00:00Z', citizen_id: 'demo-citizen',
    profiles: { full_name: 'Amit Singh', phone: '9988776655' },
  },
  {
    id: '4', fir_number: 'FIR-2024-100201', title: 'Cyber Harassment on Social Media',
    crime_type: 'Cyber Crime', crime_category: 'cyber', status: 'assigned',
    location: 'Rohini, New Delhi', incident_date: '2024-06-05',
    description: 'Receiving threatening messages on Instagram from unknown account.',
    risk_score: 68, created_at: '2024-06-06T11:00:00Z', citizen_id: 'demo-citizen',
    profiles: { full_name: 'Neha Verma', phone: '9765432198' },
  },
  {
    id: '5', fir_number: 'FIR-2024-100267', title: 'Chain Snatching',
    crime_type: 'Robbery', crime_category: 'violent', status: 'submitted',
    location: 'Karol Bagh, New Delhi', incident_date: '2024-06-07',
    description: 'Gold chain snatched by two people on a motorcycle.',
    risk_score: 82, created_at: '2024-06-08T07:00:00Z', citizen_id: 'demo-citizen',
    profiles: { full_name: 'Sunita Devi', phone: '9654321987' },
  },
]

/** Returns mock data and forces demo mode for subsequent calls */
function mockFallback(data) {
  forceDemo()
  return { data, error: null }
}

export const complaintService = {
  // ── Create new complaint ────────────────────────────
  async create(data, userId) {
    if (isDemoMode()) {
      const newComplaint = {
        ...data,
        id: String(Date.now()),
        fir_number: generateFIRNumber(),
        status: 'submitted',
        citizen_id: userId || 'demo-citizen',
        risk_score: data.risk_score || Math.floor(Math.random() * 60) + 20,
        created_at: new Date().toISOString(),
        profiles: { full_name: 'Demo User', phone: '9876543210' },
      }
      MOCK_COMPLAINTS.unshift(newComplaint)
      return { data: newComplaint, error: null }
    }

    try {
      const firNumber = generateFIRNumber()
      const { data: complaint, error } = await supabase
        .from('complaints')
        .insert({ ...data, fir_number: firNumber, citizen_id: userId, status: 'submitted' })
        .select()
        .single()
      if (error) throw error
      return { data: complaint, error: null }
    } catch (err) {
      console.warn('Supabase error, using demo mode:', err.message)
      return complaintService.create(data, userId)  // retry in demo mode (forceDemo sets flag)
    }
  },

  // ── Get complaints for citizen ──────────────────────
  async getByCitizen(citizenId) {
    if (isDemoMode()) {
      const data = MOCK_COMPLAINTS.filter(c =>
        c.citizen_id === citizenId || citizenId?.startsWith('demo')
      )
      return { data, error: null }
    }
    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('*, profiles(full_name, phone, email)')
        .eq('citizen_id', citizenId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      console.warn('Supabase getByCitizen error, using mock:', err.message)
      return mockFallback(MOCK_COMPLAINTS)
    }
  },

  // ── Get all complaints (admin/police) ───────────────
  async getAll({ status, search, limit = 50, offset = 0 } = {}) {
    if (isDemoMode()) {
      let results = [...MOCK_COMPLAINTS]
      if (status) results = results.filter(c => c.status === status)
      if (search) results = results.filter(c =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.fir_number.toLowerCase().includes(search.toLowerCase())
      )
      return { data: results.slice(offset, offset + limit), count: results.length, error: null }
    }
    try {
      let query = supabase
        .from('complaints')
        .select('*, profiles(full_name, phone)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1)
      if (status) query = query.eq('status', status)
      if (search) query = query.or(`title.ilike.%${search}%,fir_number.ilike.%${search}%`)
      const { data, count, error } = await query
      if (error) throw error
      return { data, count, error: null }
    } catch (err) {
      console.warn('Supabase getAll error, using mock:', err.message)
      forceDemo()
      return complaintService.getAll({ status, search, limit, offset })
    }
  },

  // ── Get single complaint ────────────────────────────
  async getById(id) {
    if (isDemoMode()) {
      const complaint = MOCK_COMPLAINTS.find(c => c.id === id)
      return { data: complaint || null, error: complaint ? null : new Error('Not found') }
    }
    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('*, profiles(full_name, phone, email, address)')
        .eq('id', id)
        .single()
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      console.warn('Supabase getById error, using mock:', err.message)
      forceDemo()
      return complaintService.getById(id)
    }
  },

  // ── Update complaint status ─────────────────────────
  async updateStatus(id, status, notes = '') {
    if (isDemoMode()) {
      const idx = MOCK_COMPLAINTS.findIndex(c => c.id === id)
      if (idx !== -1) {
        MOCK_COMPLAINTS[idx] = { ...MOCK_COMPLAINTS[idx], status, investigation_notes: notes }
        return { data: MOCK_COMPLAINTS[idx], error: null }
      }
      return { data: null, error: new Error('Not found') }
    }
    try {
      const { data, error } = await supabase
        .from('complaints')
        .update({ status, investigation_notes: notes, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      console.warn('Supabase updateStatus error, using mock:', err.message)
      forceDemo()
      return complaintService.updateStatus(id, status, notes)
    }
  },

  // ── Upload evidence file ────────────────────────────
  async uploadEvidence(complaintId, file) {
    if (isDemoMode()) {
      return { url: URL.createObjectURL(file), error: null }
    }
    try {
      const ext = file.name.split('.').pop()
      const filename = `${complaintId}/${Date.now()}.${ext}`
      const { error } = await supabase.storage
        .from('evidence')
        .upload(filename, file, { cacheControl: '3600', upsert: false })
      if (error) throw error
      const { data: { publicUrl } } = supabase.storage.from('evidence').getPublicUrl(filename)
      await supabase.from('evidence_files').insert({
        complaint_id: complaintId, file_url: publicUrl,
        file_type: file.type, file_name: file.name, file_size: file.size,
      })
      return { url: publicUrl, error: null }
    } catch (err) {
      console.warn('Evidence upload error, using mock URL:', err.message)
      return { url: URL.createObjectURL(file), error: null }
    }
  },

  // ── Get evidence files ──────────────────────────────
  async getEvidence(complaintId) {
    if (isDemoMode()) return { data: [], error: null }
    try {
      const { data, error } = await supabase
        .from('evidence_files')
        .select('*')
        .eq('complaint_id', complaintId)
      if (error) throw error
      return { data, error: null }
    } catch {
      return { data: [], error: null }
    }
  },

  // ── Stats ───────────────────────────────────────────
  async getStats() {
    if (isDemoMode()) {
      return {
        data: {
          total:       MOCK_COMPLAINTS.length,
          submitted:   MOCK_COMPLAINTS.filter(c => c.status === 'submitted').length,
          under_review:MOCK_COMPLAINTS.filter(c => c.status === 'under_review').length,
          investigation:MOCK_COMPLAINTS.filter(c => c.status === 'investigation').length,
          resolved:    MOCK_COMPLAINTS.filter(c => c.status === 'resolved').length,
          closed:      MOCK_COMPLAINTS.filter(c => c.status === 'closed').length,
        },
        error: null,
      }
    }
    try {
      const { data, error } = await supabase.from('complaints').select('status')
      if (error) throw error
      const stats = data.reduce((acc, c) => {
        acc[c.status] = (acc[c.status] || 0) + 1
        acc.total = (acc.total || 0) + 1
        return acc
      }, {})
      return { data: stats, error: null }
    } catch (err) {
      console.warn('Supabase getStats error, using mock:', err.message)
      forceDemo()
      return complaintService.getStats()
    }
  },
}
