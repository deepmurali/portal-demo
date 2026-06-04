/**
 * Overview.jsx — Dashboard home view.
 * Shows welcome header, stat cards, cash value widget, and recent activity feed.
 */

import { useState } from 'react'
import { IconActivity } from './icons'

// ── Mock data ─────────────────────────────────────────────────────────────────

const getStats = (onNavigate) => [
  {
    label: 'Total Coverage',
    value: '$1,250,000',
    subtext: 'Across all active policies',
    accent: '#C47F5A',
    valueColor: '#C47F5A',
    clickable: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/>
      </svg>
    ),
  },
  {
    label: 'Active Policies',
    value: '2',
    subtext: 'Term Life & Index Universal Life',
    accent: '#2D6A4F',
    valueColor: '#2D6A4F',
    clickable: true,
    onClick: () => onNavigate('policies'),
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 11 12 14 22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
  {
    label: 'Next Review Date',
    value: 'Mar 12, 2027',
    subtext: 'Annual policy review scheduled',
    accent: '#6B6A63',
    valueColor: '#1A1A18',
    clickable: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
  },
]

// Activity items — updated to 2026 dates, with navigation targets
const ACTIVITY = [
  { id: 1, label: 'Annual Review Summary uploaded',      sub: 'Annual Review 2025 — now available in Documents', date: 'May 14, 2026',  dot: '#C47F5A', nav: 'documents' },
  { id: 2, label: 'Annual review scheduled',             sub: 'Meeting with Kassandra Talavera',                  date: 'Apr 30, 2026',  dot: '#2D6A4F', nav: 'advisor'   },
  { id: 3, label: 'Beneficiary information confirmed',   sub: 'IUL Policy — Primary & contingent verified',       date: 'Mar 11, 2026',  dot: '#2D6A4F', nav: 'policies'  },
  { id: 4, label: 'Premium payment processed',           sub: 'Index Universal Life — $310.00',                   date: 'Mar 1, 2026',   dot: '#6B6A63', nav: 'policies'  },
  { id: 5, label: 'Policy document updated',             sub: 'Term Life Insurance — Policy Agreement',           date: 'Jan 15, 2026',  dot: '#C47F5A', nav: 'documents' },
]

// ── Component ─────────────────────────────────────────────────────────────────

export default function Overview({ onNavigate }) {
  const stats = getStats(onNavigate)

  return (
    <div style={styles.container} className="fade-in">

      {/* ── Welcome header ───────────────────── */}
      <div style={styles.header}>
        <h1 style={styles.welcomeText}>Welcome back, Sarah.</h1>
        <p style={styles.welcomeSub}>
          Here's an overview of your coverage and recent account activity.
        </p>
      </div>

      {/* ── Stat cards ───────────────────────── */}
      <div style={styles.statsGrid}>
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* ── IUL Cash Value widget ────────────── */}
      <CashValueWidget />

      {/* ── Recent activity ──────────────────── */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionTitleRow}>
            <IconActivity size={16} color="#6B6A63" />
            <h2 style={styles.sectionTitle}>Recent Activity</h2>
          </div>
        </div>

        <div style={styles.activityList}>
          {ACTIVITY.map((item, i) => (
            <ActivityRow
              key={item.id}
              item={item}
              isLast={i === ACTIVITY.length - 1}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>

    </div>
  )
}

// ── Cash Value Widget ─────────────────────────────────────────────────────────

function CashValueWidget() {
  // Mock IUL cash value data — growing month over month
  const dataPoints = [18400, 19100, 19800, 20600, 21500, 22400, 23100, 24300]
  const max = Math.max(...dataPoints)
  const min = Math.min(...dataPoints)
  const range = max - min

  // Build SVG polyline points (80px tall, 320px wide)
  const points = dataPoints.map((v, i) => {
    const x = (i / (dataPoints.length - 1)) * 310 + 5
    const y = 70 - ((v - min) / range) * 55
    return `${x},${y}`
  }).join(' ')

  const lastX = (310 + 5)
  const lastY = 70 - ((dataPoints[dataPoints.length - 1] - min) / range) * 55

  // Area fill path
  const areaPath = `M5,70 ${dataPoints.map((v, i) => {
    const x = (i / (dataPoints.length - 1)) * 310 + 5
    const y = 70 - ((v - min) / range) * 55
    return `L${x},${y}`
  }).join(' ')} L315,70 Z`

  const monthLabels = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May']

  return (
    <div style={styles.cashCard}>
      {/* Left: numbers */}
      <div style={styles.cashLeft}>
        <div style={styles.cashBadge}>Index Universal Life</div>
        <div style={styles.cashLabel}>Estimated Cash Value</div>
        <div style={styles.cashValue}>$24,300</div>
        <div style={styles.cashGrowth}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#2D6A4F' }}>
            <polyline points="18 15 12 9 6 15"/>
          </svg>
          <span style={{ color: '#2D6A4F', fontFamily: "'DM Mono', monospace", fontSize: '13px', fontWeight: '500' }}>
            +$1,200
          </span>
          <span style={{ color: '#6B6A63', fontFamily: "'DM Sans', sans-serif", fontSize: '13px' }}>
            since last month
          </span>
        </div>
        <div style={styles.cashMeta}>
          Policy IUL-2023-0089 · S&P 500 indexed · 0% floor
        </div>
      </div>

      {/* Right: mini sparkline chart */}
      <div style={styles.cashChart}>
        <svg viewBox="0 0 320 80" width="100%" height="80" preserveAspectRatio="none">
          {/* Area gradient fill */}
          <defs>
            <linearGradient id="cashGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2D6A4F" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#2D6A4F" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#cashGrad)" />
          <polyline
            points={points}
            fill="none"
            stroke="#2D6A4F"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Terminal dot */}
          <circle cx={lastX - 5} cy={lastY} r="3.5" fill="#2D6A4F" />
        </svg>

        {/* Month labels */}
        <div style={styles.chartLabels}>
          {monthLabels.map(m => (
            <span key={m} style={styles.chartLabel}>{m}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ label, value, subtext, accent, valueColor, icon, clickable, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onClick : undefined}
      onKeyDown={clickable ? (e) => { if (e.key === 'Enter') onClick() } : undefined}
      style={{
        ...styles.statCard,
        cursor: clickable ? 'pointer' : 'default',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hovered
          ? '0 4px 16px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)'
          : '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        outline: 'none',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ ...styles.statIconWrap, backgroundColor: `${accent}14`, color: accent }}>
        {icon}
      </div>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, color: valueColor }}>
        {value}
      </div>
      <div style={styles.statSub}>
        {subtext}
        {clickable && (
          <span style={{ color: '#C47F5A', marginLeft: '6px', fontSize: '11px' }}>→ View</span>
        )}
      </div>
    </div>
  )
}

function ActivityRow({ item, isLast, onNavigate }) {
  const [hovered, setHovered] = useState(false)
  const isClickable = !!item.nav

  return (
    <div
      style={{
        ...styles.activityRow,
        borderBottom: isLast ? 'none' : '1px solid #F0EDE6',
        backgroundColor: hovered ? '#FDFCFA' : 'transparent',
        cursor: isClickable ? 'pointer' : 'default',
        transition: 'background-color 150ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => isClickable && onNavigate(item.nav)}
    >
      {/* Timeline dot */}
      <div style={styles.activityDotCol}>
        <div style={{ ...styles.activityDot, backgroundColor: item.dot }} />
        {!isLast && <div style={styles.activityLine} />}
      </div>

      {/* Content */}
      <div style={styles.activityContent}>
        <div style={{
          ...styles.activityLabel,
          color: hovered ? '#C47F5A' : '#1A1A18',
          transition: 'color 150ms ease',
        }}>
          {item.label}
        </div>
        <div style={styles.activitySub}>{item.sub}</div>
      </div>

      {/* Date + arrow */}
      <div style={styles.activityRight}>
        <div style={styles.activityDate}>{item.date}</div>
        {isClickable && hovered && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#C47F5A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        )}
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  container: {
    maxWidth: '900px',
    width: '100%',
  },

  header: {
    marginBottom: '36px',
  },

  welcomeText: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '36px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.03em',
    lineHeight: '1.15',
    marginBottom: '10px',
  },

  welcomeSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#6B6A63',
    lineHeight: '1.6',
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    marginBottom: '20px',
  },

  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    padding: '24px',
    transition: 'transform 200ms ease, box-shadow 200ms ease',
  },

  statIconWrap: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
  },

  statLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '8px',
  },

  statValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '26px',
    fontWeight: '500',
    letterSpacing: '-0.02em',
    lineHeight: '1.1',
    marginBottom: '6px',
  },

  statSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    lineHeight: '1.4',
  },

  // ── Cash value card ──────────────────────

  cashCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    padding: '24px 28px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '40px',
  },

  cashLeft: {
    flex: '0 0 auto',
    minWidth: '220px',
  },

  cashBadge: {
    display: 'inline-block',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#2D6A4F',
    backgroundColor: 'rgba(45,106,79,0.1)',
    border: '1px solid rgba(45,106,79,0.18)',
    borderRadius: '20px',
    padding: '3px 10px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    marginBottom: '12px',
  },

  cashLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '6px',
  },

  cashValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '32px',
    fontWeight: '500',
    color: '#1A1A18',
    letterSpacing: '-0.03em',
    lineHeight: '1.1',
    marginBottom: '8px',
  },

  cashGrowth: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    marginBottom: '10px',
  },

  cashMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#6B6A63',
    lineHeight: '1.5',
  },

  cashChart: {
    flex: 1,
    minWidth: 0,
  },

  chartLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '6px',
    padding: '0 2px',
  },

  chartLabel: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#6B6A63',
  },

  // ── Activity ─────────────────────────────

  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  sectionHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid #F0EDE6',
  },

  sectionTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  sectionTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.01em',
  },

  activityList: {},

  activityRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    padding: '16px 24px',
  },

  activityDotCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: '4px',
    flexShrink: 0,
    width: '12px',
  },

  activityDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
  },

  activityLine: {
    width: '1px',
    flex: 1,
    minHeight: '24px',
    backgroundColor: '#E8E6DF',
    marginTop: '4px',
  },

  activityContent: {
    flex: 1,
    minWidth: 0,
  },

  activityLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '2px',
  },

  activitySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
  },

  activityRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexShrink: 0,
    paddingTop: '2px',
  },

  activityDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#6B6A63',
    whiteSpace: 'nowrap',
  },
}
