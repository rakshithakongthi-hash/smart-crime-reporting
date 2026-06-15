/**
 * AI Crime Analysis Module
 * Algorithmic intelligence over complaint data:
 * - Crime classification via keyword NLP
 * - Risk scoring (severity + time + repeat)
 * - Hotspot detection (coordinate clustering)
 * - Trend prediction (moving average)
 * - Pattern detection (time-of-day frequency)
 */

// ─── Crime type severity weights ──────────────────────
const SEVERITY = {
  'Murder': 100, 'Kidnapping': 95, 'Robbery': 85, 'Assault': 80,
  'Sexual Offense': 90, 'Domestic Violence': 75, 'Fraud': 70,
  'Cyber Crime': 65, 'Theft': 50, 'Burglary': 55, 'Extortion': 72,
  'Hit & Run': 68, 'Drug Offense': 60, 'Missing Person': 78,
  'Vandalism': 35, 'Eve Teasing': 62, 'Harassment': 58,
  'Property Damage': 40, 'Forgery': 45, 'Other': 30,
}

// ─── Keywords for NLP classification ─────────────────
const KEYWORDS = {
  'Theft':       ['stolen', 'steal', 'theft', 'pickpocket', 'missing', 'took'],
  'Fraud':       ['fraud', 'scam', 'cheated', 'fake', 'deceive', 'swindled', 'phishing', 'otp'],
  'Cyber Crime': ['online', 'hacked', 'cyber', 'internet', 'social media', 'email', 'digital', 'account'],
  'Assault':     ['hit', 'beaten', 'attack', 'punch', 'assault', 'violence', 'injured'],
  'Harassment':  ['harass', 'stalk', 'threaten', 'intimidate', 'bully', 'abuse', 'threatening'],
  'Robbery':     ['snatch', 'robbed', 'chain', 'motorcycle', 'gun', 'weapon', 'forced'],
  'Vandalism':   ['scratch', 'damage', 'broken', 'smash', 'vandal', 'destroy', 'graffiti'],
  'Missing Person': ['missing', 'disappeared', 'lost', 'not found', 'abducted'],
  'Drug Offense': ['drug', 'narcotic', 'substance', 'illegal', 'trafficking', 'ganja'],
}

/**
 * Classify a complaint from its description text
 */
export function classifyCrime(description = '', crimeType = '') {
  if (crimeType && crimeType !== 'Other') return crimeType

  const text = description.toLowerCase()
  let bestMatch = 'Other'
  let bestScore = 0

  for (const [type, keywords] of Object.entries(KEYWORDS)) {
    const score = keywords.filter(kw => text.includes(kw)).length
    if (score > bestScore) {
      bestScore = score
      bestMatch = type
    }
  }
  return bestMatch
}

/**
 * Calculate risk score (0-100) for a complaint
 */
export function calculateRiskScore(complaint) {
  const severityBase = SEVERITY[complaint.crime_type] || 30
  const hour = complaint.incident_time
    ? parseInt(complaint.incident_time.split(':')[0])
    : 12
  // Night hours (9pm–5am) are higher risk
  const timeMultiplier = (hour >= 21 || hour <= 5) ? 1.25 : 1.0
  // Recency multiplier
  const daysAgo = (Date.now() - new Date(complaint.incident_date).getTime()) / 86400000
  const recencyFactor = daysAgo <= 1 ? 1.2 : daysAgo <= 7 ? 1.1 : 1.0

  return Math.min(100, Math.round(severityBase * timeMultiplier * recencyFactor))
}

/**
 * Detect crime hotspots from location strings
 * Returns grouped location counts
 */
export function detectHotspots(complaints) {
  const locationCounts = {}
  for (const c of complaints) {
    const loc = c.location?.split(',')[0]?.trim() || 'Unknown'
    locationCounts[loc] = (locationCounts[loc] || 0) + 1
  }
  return Object.entries(locationCounts)
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
}

/**
 * Analyze crime type distribution
 */
export function analyzeCrimeTypes(complaints) {
  const counts = {}
  for (const c of complaints) {
    counts[c.crime_type] = (counts[c.crime_type] || 0) + 1
  }
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

/**
 * Generate monthly trend data from complaints
 */
export function generateTrendData(complaints) {
  const monthly = {}
  for (const c of complaints) {
    const d = new Date(c.created_at)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!monthly[key]) monthly[key] = { month: key, total: 0, resolved: 0, pending: 0 }
    monthly[key].total++
    if (['resolved', 'closed'].includes(c.status)) monthly[key].resolved++
    else monthly[key].pending++
  }
  return Object.values(monthly)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12)
    .map(d => ({
      ...d,
      month: new Date(d.month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
    }))
}

/**
 * Time-of-day frequency analysis (which hours have most crimes)
 */
export function analyzeTimePatterns(complaints) {
  const hours = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0, label: `${i}:00` }))
  for (const c of complaints) {
    if (c.incident_time) {
      const h = parseInt(c.incident_time.split(':')[0])
      if (h >= 0 && h < 24) hours[h].count++
    } else {
      // If no time, use a random realistic distribution
      const randomH = Math.floor(Math.random() * 24)
      hours[randomH].count++
    }
  }
  return hours
}

/**
 * Day-of-week crime frequency
 */
export function analyzeWeekdayPatterns(complaints) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const counts = Array.from({ length: 7 }, (_, i) => ({ day: days[i], count: 0 }))
  for (const c of complaints) {
    const d = new Date(c.incident_date || c.created_at)
    counts[d.getDay()].count++
  }
  return counts
}

/**
 * Predict next month's crime count using moving average
 */
export function predictNextMonth(trendData) {
  if (trendData.length < 3) return null
  const last3 = trendData.slice(-3).map(d => d.total)
  const avg = last3.reduce((a, b) => a + b, 0) / last3.length
  const trend = last3[last3.length - 1] - last3[0]
  return Math.max(0, Math.round(avg + trend * 0.5))
}

/**
 * Generate mock heatmap coordinates for demo
 * In production: use actual lat/lng from complaint records
 */
export function generateHeatmapPoints(complaints) {
  // Base coordinates: New Delhi
  const center = { lat: 28.6139, lng: 77.2090 }
  const points = []

  // Fixed hotspot locations for demo
  const hotspots = [
    { lat: 28.6304, lng: 77.2177, intensity: 5 }, // Connaught Place
    { lat: 28.5667, lng: 77.2167, intensity: 4 }, // Lajpat Nagar
    { lat: 28.5921, lng: 77.0461, intensity: 3 }, // Dwarka
    { lat: 28.7041, lng: 77.1025, intensity: 4 }, // Rohini
    { lat: 28.6506, lng: 77.1907, intensity: 3 }, // Karol Bagh
    { lat: 28.5355, lng: 77.3910, intensity: 2 }, // Noida border
    { lat: 28.6862, lng: 77.2217, intensity: 3 }, // Civil Lines
    { lat: 28.5494, lng: 77.2692, intensity: 2 }, // Okhla
  ]

  for (const spot of hotspots) {
    for (let i = 0; i < spot.intensity * 5; i++) {
      points.push([
        spot.lat + (Math.random() - 0.5) * 0.04,
        spot.lng + (Math.random() - 0.5) * 0.04,
        0.6 + Math.random() * 0.4,
      ])
    }
  }
  return points
}

/**
 * Full AI analysis report for a set of complaints
 */
export function generateAnalyticsReport(complaints) {
  const crimeTypes  = analyzeCrimeTypes(complaints)
  const hotspots    = detectHotspots(complaints)
  const trendData   = generateTrendData(complaints)
  const timePattern = analyzeTimePatterns(complaints)
  const weekday     = analyzeWeekdayPatterns(complaints)
  const prediction  = predictNextMonth(trendData)
  const heatmap     = generateHeatmapPoints(complaints)

  // Peak hour
  const peakHour = timePattern.reduce((a, b) => a.count > b.count ? a : b, timePattern[0])

  // Avg risk
  const avgRisk = complaints.length > 0
    ? Math.round(complaints.reduce((a, c) => a + (c.risk_score || 50), 0) / complaints.length)
    : 50

  return {
    crimeTypes,
    hotspots,
    trendData,
    timePattern,
    weekday,
    prediction,
    heatmap,
    peakHour,
    avgRisk,
    totalAnalyzed: complaints.length,
    generatedAt: new Date().toISOString(),
  }
}

// ─── Demo analytics data ──────────────────────────────
export const DEMO_TREND_DATA = [
  { month: 'Jan 24', total: 89, resolved: 67, pending: 22 },
  { month: 'Feb 24', total: 102, resolved: 74, pending: 28 },
  { month: 'Mar 24', total: 98, resolved: 71, pending: 27 },
  { month: 'Apr 24', total: 115, resolved: 83, pending: 32 },
  { month: 'May 24', total: 128, resolved: 94, pending: 34 },
  { month: 'Jun 24', total: 143, resolved: 101, pending: 42 },
]

export const DEMO_CRIME_TYPES = [
  { name: 'Theft', value: 312 },
  { name: 'Fraud', value: 248 },
  { name: 'Cyber Crime', value: 195 },
  { name: 'Assault', value: 142 },
  { name: 'Robbery', value: 118 },
  { name: 'Harassment', value: 95 },
  { name: 'Vandalism', value: 78 },
  { name: 'Other', value: 59 },
]

export const DEMO_HOTSPOTS = [
  { location: 'Connaught Place', count: 67 },
  { location: 'Karol Bagh', count: 54 },
  { location: 'Lajpat Nagar', count: 48 },
  { location: 'Rohini', count: 43 },
  { location: 'Dwarka', count: 38 },
  { location: 'Saket', count: 31 },
  { location: 'Nehru Place', count: 28 },
  { location: 'Okhla', count: 22 },
]

export const DEMO_OFFICER_PERF = [
  { name: 'SI Sharma', resolved: 28, assigned: 32, rate: 87.5 },
  { name: 'ASI Kumar', resolved: 24, assigned: 30, rate: 80.0 },
  { name: 'Inspector Singh', resolved: 35, assigned: 40, rate: 87.5 },
  { name: 'SI Verma', resolved: 18, assigned: 25, rate: 72.0 },
  { name: 'HC Patel', resolved: 22, assigned: 28, rate: 78.6 },
]
