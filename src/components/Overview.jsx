/**
 * Overview.jsx — Dashboard home view.
 * Shows welcome header, 3 stat cards, and recent activity feed.
 */

import { IconActivity, IconChevronRight } from './icons'

// ── Mock data ─────────────────────────────────────────────────────────────────

const STATS = [
  {
    label: 'Total Coverage',
    value: '$1,250,000',
    subtext: 'Across all active policies',
    accent: '#C47F5A',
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
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 11 12 14 22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
  {
    label: 'Next Review Date',
    value: 'Aug 14, 2025',
    subtext: 'Annual policy review scheduled',
    accent: '#6B6A63',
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

const ACTIVITY = [
  { id: 1, label: 'Policy document updated',         sub: 'Term Life Insurance — Policy Agreement',    date: 'June 2, 2025',   dot: '#C47F5A' },
  { id: 2, label: 'Annual review scheduled',         sub: 'Meeting with Kassandra Talavera',           date: 'May 28, 2025',   dot: '#2D6A4F' },
  { id: 3, label: 'Beneficiary information confirmed', sub: 'IUL Policy — Primary & contingent verified', date: 'Apr 15, 2025',  dot: '#2D6A4F' },
  { id: 4, label: 'Premium payment processed',       sub: 'Index Universal Life — $310.00',            date: 'Apr 1, 2025',    dot: '#6B6A63' },
  { id: 5, label: 'Welcome to the client portal',    sub: 'Your account was activated',                date: 'Mar 5, 2023',    dot: '#6B6A63' },
]

// ── Component ─────────────────────────────────────────────────────────────────

export default function Overview() {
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
        {STATS.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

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
            <ActivityRow key={item.id} item={item} isLast={i === ACTIVITY.length - 1} />
          ))}
        </div>
      </div>

    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ label, value, subtext, accent, icon }) {
  return (
    <div
      style={styles.statCard}
      onMouseEnter={e => Object.assign(e.currentTarget.style, {
        transform: 'translateY(-2px)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
      })}
      onMouseLeave={e => Object.assign(e.currentTarget.style, {
        transform: 'translateY(0)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
      })}
    >
      <div style={{ ...styles.statIconWrap, backgroundColor: `${accent}14`, color: accent }}>
        {icon}
      </div>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, color: accent === '#6B6A63' ? '#1A1A18' : accent }}>
        {value}
      </div>
      <div style={styles.statSub}>{subtext}</div>
    </div>
  )
}

function ActivityRow({ item, isLast }) {
  return (
    <div style={{
      ...styles.activityRow,
      borderBottom: isLast ? 'none' : '1px solid #F0EDE6',
    }}>
      {/* Timeline dot */}
      <div style={styles.activityDotCol}>
        <div style={{ ...styles.activityDot, backgroundColor: item.dot }} />
        {!isLast && <div style={styles.activityLine} />}
      </div>

      {/* Content */}
      <div style={styles.activityContent}>
        <div style={styles.activityLabel}>{item.label}</div>
        <div style={styles.activitySub}>{item.sub}</div>
      </div>

      {/* Date */}
      <div style={styles.activityDate}>{item.date}</div>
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
    marginBottom: '40px',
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
    marginBottom: '40px',
  },

  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
    transition: 'transform 200ms ease, box-shadow 200ms ease',
    cursor: 'default',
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
    color: '#1A1A18',
    marginBottom: '2px',
  },

  activitySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
  },

  activityDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#6B6A63',
    whiteSpace: 'nowrap',
    paddingTop: '2px',
    flexShrink: 0,
  },
}
