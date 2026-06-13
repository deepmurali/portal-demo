import { useState } from 'react'
import { IconUsers, IconClipboard, IconUserPlus, IconBookOpen, IconActivity } from '../../components/icons'
import { clientsByAgent, tasksByAgent, leadsByAgent, TRAINING } from '../../data/mockData'
const CLIENTS = clientsByAgent('a-001')
const TASKS = tasksByAgent('a-001')
const LEADS = leadsByAgent('a-001')

const pendingTasks = TASKS.filter(t => !t.completed)
const pendingLeads = LEADS.filter(l => l.status !== 'Converted')
const activeClients = CLIENTS.length

const STATS = [
  {
    label: 'Total Clients',
    value: `${activeClients}`,
    subtext: 'Active in your book',
    accent: '#6366F1',
    valueColor: '#6366F1',
    borderColor: '#6366F1',
    Icon: IconUsers,
    nav: 'clients',
    trend: {
      type: 'bar',
      data: [2, 3, 3, 4, 5],
      labels: ['Feb', 'Mar', 'Apr', 'May', 'Jun'],
      color: '#6366F1',
    },
  },
  {
    label: 'Open Tasks',
    value: `${pendingTasks.length}`,
    subtext: '2 urgent, 3 normal priority',
    accent: '#0F172A',
    valueColor: '#0F172A',
    borderColor: '#0F172A',
    Icon: IconClipboard,
    nav: 'tasks',
    trend: {
      type: 'pills',
      items: [
        { label: 'Urgent', count: 2, color: '#D0342C' },
        { label: 'High', count: 1, color: '#6366F1' },
        { label: 'Normal', count: 2, color: '#64748B' },
      ],
    },
  },
  {
    label: 'Pending Leads',
    value: `${pendingLeads.length}`,
    subtext: '1 converted this quarter',
    accent: '#0EA5E9',
    valueColor: '#0EA5E9',
    borderColor: '#0EA5E9',
    Icon: IconUserPlus,
    nav: 'leads',
    trend: {
      type: 'funnel',
      items: [
        { label: 'New', count: LEADS.filter(l => l.status === 'New').length },
        { label: 'Contacted', count: LEADS.filter(l => l.status === 'Contacted').length },
        { label: 'In Progress', count: LEADS.filter(l => l.status === 'In Progress').length },
      ],
    },
  },
  {
    label: 'Active Trainees',
    value: `${TRAINING.trainees.length}`,
    subtext: '2 on track, 1 needs attention',
    accent: '#64748B',
    valueColor: '#64748B',
    borderColor: '#64748B',
    Icon: IconBookOpen,
    nav: 'training',
    trend: {
      type: 'trainee',
      trainees: TRAINING.trainees,
    },
  },
]

const ACTIVITY = [
  { id: 1, label: "James Hartley — premium in grace period", sub: 'Action required · TL-2023-0288', date: 'Jun 6, 2026', dot: '#D0342C', nav: 'clients' },
  { id: 2, label: 'New lead: Aaliyah Johnson added', sub: 'Source: Cold Outreach · HR Director', date: 'Jun 6, 2026', dot: '#6366F1', nav: 'leads' },
  { id: 3, label: "Q2 production message from Kassandra", sub: 'Ahead of target by 12%', date: 'Jun 6, 2026', dot: '#0EA5E9', nav: 'messages' },
  { id: 4, label: 'Priya Nair review due in 9 days', sub: 'Jun 15, 2026 · 3 policies', date: 'Jun 5, 2026', dot: '#6366F1', nav: 'clients' },
  { id: 5, label: 'Brian Nakamura converted — TL-2026-0512 signed', sub: 'Referred by David Okonkwo', date: 'Jun 2, 2026', dot: '#0EA5E9', nav: 'leads' },
  { id: 6, label: 'Jordan Mills completed First 5 Presentations', sub: 'Training milestone achieved', date: 'May 30, 2026', dot: '#0EA5E9', nav: 'training' },
]

export default function AgentOverview({ onNavigate }) {
  return (
    <div className="fade-in">

      <div style={styles.header}>
        <h1 style={styles.welcomeText}>Good morning, Marcus.</h1>
        <p style={styles.welcomeSub}>Here's what needs your attention today across your book of business.</p>
      </div>

      {/* ── Stat cards ── */}
      <div style={styles.statsGrid}>
        {STATS.map((stat, i) => (
          <StatCard key={i} {...stat} index={i} onNavigate={onNavigate} />
        ))}
      </div>

      {/* ── Activity feed ── */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionTitleRow}>
            <IconActivity size={16} color="#64748B" />
            <h2 style={styles.sectionTitle}>Recent Activity</h2>
          </div>
        </div>
        <div>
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

function StatCard({ label, value, subtext, accent, valueColor, borderColor, Icon, nav, trend, index, onNavigate }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onNavigate(nav)}
      onKeyDown={e => e.key === 'Enter' && onNavigate(nav)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.statCard,
        animation: 'cardFadeUp 300ms cubic-bezier(0.23, 1, 0.32, 1) both',
        animationDelay: `${index * 60}ms`,
        borderTop: `3px solid ${borderColor}`,
        cursor: 'pointer',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hovered
          ? '0 6px 20px rgba(0,0,0,0.09), 0 2px 6px rgba(0,0,0,0.05)'
          : '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        outline: 'none',
        transition: 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease',
      }}
    >
      <div style={{ ...styles.statIconWrap, backgroundColor: `${accent}12`, color: accent }}>
        <Icon size={22} color="currentColor" />
      </div>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, color: valueColor }}>{value}</div>
      <div style={styles.statSub}>
        {subtext}
        <span style={{ color: '#6366F1', marginLeft: '6px', fontSize: '11px' }}>→ View</span>
      </div>
      <div style={styles.statDivider} />
      <TrendWidget trend={trend} />
    </div>
  )
}

function TrendWidget({ trend }) {
  if (trend.type === 'bar') {
    const max = Math.max(...trend.data)
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '28px' }}>
        {trend.data.map((v, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', flex: 1 }}>
            <div style={{
              width: '100%',
              height: `${Math.round((v / max) * 22)}px`,
              backgroundColor: i === trend.data.length - 1 ? trend.color : `${trend.color}40`,
              borderRadius: '3px',
              transition: 'height 300ms ease',
            }} />
          </div>
        ))}
      </div>
    )
  }

  if (trend.type === 'pills') {
    return (
      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
        {trend.items.map(item => (
          <span key={item.label} style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: '10px',
            fontWeight: '600',
            color: item.color,
            backgroundColor: `${item.color}12`,
            border: `1px solid ${item.color}38`,
            borderRadius: '5px',
            padding: '2px 7px',
            letterSpacing: '0.02em',
          }}>
            {item.count} {item.label}
          </span>
        ))}
      </div>
    )
  }

  if (trend.type === 'funnel') {
    return (
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        {trend.items.map((item, i) => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '14px', fontWeight: '600', color: '#0F172A', lineHeight: 1 }}>{item.count}</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '10px', color: '#64748B', marginTop: '2px' }}>{item.label}</div>
            </div>
            {i < trend.items.length - 1 && (
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#C8C5BC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            )}
          </div>
        ))}
      </div>
    )
  }

  if (trend.type === 'trainee') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {trend.trainees.map(t => (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '20px', height: '20px', borderRadius: '50%',
              backgroundColor: t.avatarColor,
              fontFamily: "'DM Sans', sans-serif", fontSize: '8px', fontWeight: '700',
              color: '#F8F9FA', display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              {t.initials}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ height: '4px', backgroundColor: '#E2E8F0', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.round((t.progress / t.total) * 100)}%`,
                  backgroundColor: t.status === 'Behind' ? '#6366F1' : '#0EA5E9',
                  borderRadius: '2px',
                }} />
              </div>
            </div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', color: '#64748B', flexShrink: 0 }}>
              {t.progress}/{t.total}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return null
}

function ActivityRow({ item, isLast, onNavigate }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      style={{
        ...styles.activityRow,
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        backgroundColor: hovered ? '#FDFCFA' : 'transparent',
        cursor: 'pointer',
        transition: 'background-color 150ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onNavigate(item.nav)}
    >
      <div style={styles.activityDotCol}>
        <div style={{ ...styles.activityDot, backgroundColor: item.dot }} />
        {!isLast && <div style={styles.activityLine} />}
      </div>
      <div style={styles.activityContent}>
        <div style={{ ...styles.activityLabel, color: hovered ? '#6366F1' : '#0F172A', transition: 'color 150ms ease' }}>
          {item.label}
        </div>
        <div style={styles.activitySub}>{item.sub}</div>
      </div>
      <div style={styles.activityRight}>
        <div style={styles.activityDate}>{item.date}</div>
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke="#6366F1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'translateX(0)' : 'translateX(-4px)',
            transition: 'opacity 150ms cubic-bezier(0.23, 1, 0.32, 1), transform 150ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </div>
    </div>
  )
}

const styles = {
  header: { marginBottom: '32px' },

  welcomeText: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '36px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.03em',
    lineHeight: '1.15',
    marginBottom: '10px',
  },

  welcomeSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#64748B',
    lineHeight: '1.6',
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '16px',
    marginBottom: '24px',
  },

  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    padding: '22px',
  },

  statIconWrap: {
    width: '44px',
    height: '44px',
    borderRadius: '11px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
  },

  statLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '500',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '6px',
  },

  statValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '32px',
    fontWeight: '500',
    letterSpacing: '-0.03em',
    lineHeight: '1.05',
    marginBottom: '4px',
  },

  statSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.4',
    marginBottom: '0',
  },

  statDivider: {
    height: '1px',
    backgroundColor: '#F1F5F9',
    margin: '14px 0 12px',
  },

  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  sectionHeader: {
    padding: '18px 22px',
    borderBottom: '1px solid #F1F5F9',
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
    color: '#0F172A',
    letterSpacing: '-0.01em',
  },

  activityRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '14px 22px',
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
    minHeight: '20px',
    backgroundColor: '#E2E8F0',
    marginTop: '4px',
  },

  activityContent: { flex: 1, minWidth: 0 },

  activityLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '2px',
  },

  activitySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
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
    fontSize: '11px',
    color: '#64748B',
    whiteSpace: 'nowrap',
  },
}
