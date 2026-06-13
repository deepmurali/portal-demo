/**
 * AgentHome.jsx — Agent's daily command center.
 * Personal KPIs · Today's agenda (tasks sorted by urgency) · Notifications
 */

import { useState } from 'react'
import {
  clientsByAgent, tasksByAgent, leadsByAgent, policiesByClient,
  notificationsForAgent, CLIENTS,
} from '../../data/mockData'
import {
  IconBriefcase,
  IconCheck,
  IconClipboard,
  IconGraduationCap,
  IconMail,
  IconShield,
  IconSparkle,
} from '../../components/icons'

const AGENT_ID = 'a-001'

// ── Computed constants ────────────────────────────────────────────────────────
const MY_CLIENTS  = clientsByAgent(AGENT_ID)
const MY_TASKS    = tasksByAgent(AGENT_ID)
const MY_LEADS    = leadsByAgent(AGENT_ID)
const MY_POLICIES = MY_CLIENTS.flatMap(c => policiesByClient(c.id))
const MY_NOTIFS   = notificationsForAgent(AGENT_ID)

const OPEN_TASKS  = MY_TASKS.filter(t => !t.completed)
const PIPELINE    = MY_LEADS.filter(l => !['Converted', 'Closed Lost'].includes(l.status))
const ACTIVE_POL  = MY_POLICIES.filter(p => p.status === 'Active').length

const PRIORITY_RANK = { Urgent: 0, High: 1, Normal: 2 }

// Agenda items = open tasks sorted by priority then due date
const AGENDA = [...OPEN_TASKS].sort((a, b) => {
  const pd = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  if (pd !== 0) return pd
  return new Date(a.dueDate) - new Date(b.dueDate)
})

// Leads with no contact yet
const FOLLOWUP_LEADS = PIPELINE.filter(l => !l.lastContact)

// Upcoming reviews (show all for the demo)
const UPCOMING_REVIEWS = MY_CLIENTS
  .filter(c => c.status !== 'At Risk')
  .map(c => ({ name: c.name, nextReview: c.nextReview, status: c.status, id: c.id }))
  .slice(0, 4)

// ── KPI Card ──────────────────────────────────────────────────────────────────

function KPICard({ label, value, sub, top, alert }) {
  return (
    <div style={{ ...s.kpiCard }}>
      <div style={{ ...s.kpiTop, backgroundColor: top }} />
      <div style={s.kpiLabel}>{label}</div>
      <div style={{ ...s.kpiValue, color: alert ? '#D0342C' : '#0F172A' }}>{value}</div>
      {sub && <div style={s.kpiSub}>{sub}</div>}
    </div>
  )
}

// ── Agenda item ───────────────────────────────────────────────────────────────

function AgendaItem({ task, isLast }) {
  const isUrgent = task.priority === 'Urgent'
  const isHigh   = task.priority === 'High'
  const borderColor = isUrgent ? '#D0342C' : isHigh ? '#6366F1' : '#94A3B8'
  const badgeBg     = isUrgent ? 'rgba(208,52,44,0.1)' : isHigh ? 'rgba(99,102,241,0.1)' : 'rgba(155,154,147,0.1)'
  const badgeColor  = isUrgent ? '#D0342C' : isHigh ? '#6366F1' : '#64748B'

  return (
    <div style={{
      ...s.agendaItem,
      borderLeft: `3px solid ${borderColor}`,
      borderBottom: isLast ? 'none' : '1px solid #F8F9FA',
    }}>
      <div style={s.agendaTop}>
        <div style={{ ...s.priorityBadge, color: badgeColor, backgroundColor: badgeBg }}>
          {task.priority}
        </div>
        {task.clientName && (
          <div style={s.agendaClient}>{task.clientName}</div>
        )}
        <div style={s.agendaDue}>{task.dueDate}</div>
      </div>
      <div style={s.agendaDesc}>{task.description}</div>
    </div>
  )
}

// ── Follow-up item ────────────────────────────────────────────────────────────

function FollowupItem({ lead, isLast }) {
  return (
    <div style={{ ...s.followupItem, borderBottom: isLast ? 'none' : '1px solid #F8F9FA' }}>
      <div style={s.followupLeft}>
        <span style={s.followupBadge}>{lead.source}</span>
        <span style={s.followupName}>{lead.name}</span>
      </div>
      <div style={s.followupRight}>
        <span style={s.noContactChip}>No contact yet</span>
        <span style={s.followupDate}>Added {lead.createdDate}</span>
      </div>
    </div>
  )
}

// ── Notification item ─────────────────────────────────────────────────────────

const TYPE_META = {
  task:     { icon: IconCheck, bg: 'rgba(208,52,44,0.08)',  color: '#D0342C' },
  review:   { icon: IconClipboard, bg: 'rgba(99,102,241,0.08)', color: '#6366F1' },
  lead:     { icon: IconBriefcase, bg: 'rgba(14,165,233,0.08)',  color: '#0EA5E9' },
  message:  { icon: IconMail, bg: 'rgba(15,23,42,0.06)',   color: '#0F172A' },
  training: { icon: IconGraduationCap, bg: 'rgba(107,106,99,0.08)', color: '#64748B' },
  policy:   { icon: IconShield, bg: 'rgba(99,102,241,0.08)', color: '#6366F1' },
}

function NotifItem({ notif, onMarkRead, isLast }) {
  const meta = TYPE_META[notif.type] || TYPE_META.policy
  const Icon = meta.icon
  return (
    <div
      onClick={() => !notif.read && onMarkRead(notif.id)}
      style={{
        ...s.notifItem,
        backgroundColor: notif.read ? 'transparent' : 'rgba(99,102,241,0.04)',
        borderBottom: isLast ? 'none' : '1px solid #F8F9FA',
        cursor: notif.read ? 'default' : 'pointer',
      }}
    >
      <div style={{ ...s.notifIcon, backgroundColor: meta.bg }}>
        <Icon size={15} color={meta.color} />
      </div>
      <div style={s.notifBody}>
        <div style={s.notifText}>{notif.message}</div>
        <div style={s.notifTime}>{notif.timestamp.split(' · ')[0]}</div>
      </div>
      {!notif.read && <div style={s.unreadDot} />}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AgentHome({ onNavigate }) {
  const [notifs, setNotifs] = useState(MY_NOTIFS.map(n => ({ ...n })))

  function markRead(id) {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  function markAllRead() {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })))
  }

  const unreadCount = notifs.filter(n => !n.read).length

  return (
    <div className="fade-in" style={s.page}>

      {/* ── Header ──────────────────────────────── */}
      <div style={s.header}>
        <div>
          <h1 style={{ ...s.title, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>Good morning, Marcus</span>
            <IconSparkle size={20} color="#6366F1" />
          </h1>
          <p style={s.sub}>Here's your day — June 8, 2026.</p>
        </div>
      </div>

      {/* ── KPI row ─────────────────────────────── */}
      <div style={s.kpiRow}>
        <KPICard label="My Clients"       value={MY_CLIENTS.length}  sub="in active book"         top="#0F172A" />
        <KPICard label="Active Policies"  value={ACTIVE_POL}         sub={`of ${MY_POLICIES.length} total`} top="#0EA5E9" />
        <KPICard label="Open Tasks"       value={OPEN_TASKS.length}  sub={`${OPEN_TASKS.filter(t => t.priority === 'Urgent').length} urgent`} top="#6366F1" alert={OPEN_TASKS.some(t => t.priority === 'Urgent')} />
        <KPICard label="Pipeline Leads"   value={PIPELINE.length}    sub={`${FOLLOWUP_LEADS.length} need follow-up`} top="#6366F1" />
      </div>

      {/* ── Two-column main ─────────────────────── */}
      <div style={s.twoCol}>

        {/* Left: Agenda + Reviews */}
        <div style={s.leftCol}>

          {/* Today's agenda */}
          <div style={s.card}>
            <div style={s.cardHead}>
              <div style={s.cardTitle}>Today's Agenda</div>
              <div style={s.cardMeta}>{OPEN_TASKS.length} open · sorted by urgency</div>
            </div>
            {AGENDA.map((task, i) => (
              <AgendaItem key={task.id} task={task} isLast={i === AGENDA.length - 1 && FOLLOWUP_LEADS.length === 0} />
            ))}

            {/* Follow-up leads */}
            {FOLLOWUP_LEADS.length > 0 && (
              <>
                <div style={s.sectionDivider}>
                  <span style={s.sectionLabel}>Leads needing contact</span>
                </div>
                {FOLLOWUP_LEADS.map((lead, i) => (
                  <FollowupItem key={lead.id} lead={lead} isLast={i === FOLLOWUP_LEADS.length - 1} />
                ))}
              </>
            )}
          </div>

          {/* Upcoming reviews */}
          <div style={{ ...s.card, marginTop: '16px' }}>
            <div style={s.cardHead}>
              <div style={s.cardTitle}>Upcoming Reviews</div>
              <button
                onClick={() => onNavigate('clients')}
                style={s.viewAllBtn}
                onMouseEnter={e => e.currentTarget.style.color = '#0F172A'}
                onMouseLeave={e => e.currentTarget.style.color = '#94A3B8'}
              >
                View all clients →
              </button>
            </div>
            {UPCOMING_REVIEWS.map((c, i) => (
              <div key={c.id} style={{
                ...s.reviewRow,
                borderBottom: i === UPCOMING_REVIEWS.length - 1 ? 'none' : '1px solid #F8F9FA',
              }}>
                <div style={s.reviewName}
                  onClick={() => onNavigate('clientProfile', { clientId: c.id })}
                >
                  {c.name}
                </div>
                <div style={s.reviewDate}>{c.nextReview}</div>
                <div style={{
                  ...s.statusBadge,
                  color: c.status === 'Active' ? '#0EA5E9' : c.status === 'Review Due' ? '#6366F1' : '#D0342C',
                  backgroundColor: c.status === 'Active' ? 'rgba(14,165,233,0.1)' : c.status === 'Review Due' ? 'rgba(99,102,241,0.1)' : 'rgba(208,52,44,0.1)',
                }}>
                  {c.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Notifications */}
        <div style={s.rightCol}>
          <div style={s.card}>
            <div style={s.cardHead}>
              <div style={s.cardTitle}>
                Notifications
                {unreadCount > 0 && (
                  <span style={s.unreadBadge}>{unreadCount}</span>
                )}
              </div>
              {unreadCount > 0 && (
                <button onClick={markAllRead} style={s.markAllBtn}
                  onMouseEnter={e => e.currentTarget.style.color = '#A6673F'}
                  onMouseLeave={e => e.currentTarget.style.color = '#6366F1'}
                >
                  Mark all read
                </button>
              )}
            </div>
            {notifs.map((n, i) => (
              <NotifItem
                key={n.id}
                notif={n}
                onMarkRead={markRead}
                isLast={i === notifs.length - 1}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '1100px', width: '100%' },

  header: { marginBottom: '28px' },

  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px', fontWeight: '600',
    color: '#0F172A', letterSpacing: '-0.03em', marginBottom: '6px',
  },

  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#64748B',
  },

  kpiRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '14px',
    marginBottom: '24px',
  },

  kpiCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    padding: '18px 18px 16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    position: 'relative',
    overflow: 'hidden',
  },

  kpiTop: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: '3px', borderRadius: '12px 12px 0 0',
  },

  kpiLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#64748B', textTransform: 'uppercase',
    letterSpacing: '0.06em', marginBottom: '8px', marginTop: '4px',
  },

  kpiValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '28px', fontWeight: '600',
    letterSpacing: '-0.02em', lineHeight: 1, marginBottom: '6px',
  },

  kpiSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8',
  },

  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gap: '16px',
    alignItems: 'start',
  },

  leftCol: {},
  rightCol: {},

  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    overflow: 'hidden',
  },

  cardHead: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 18px',
    borderBottom: '1px solid #F1F5F9',
  },

  cardTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600',
    color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px',
  },

  cardMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8',
  },

  // ── Agenda ──

  agendaItem: {
    padding: '12px 18px 12px 15px',
    marginLeft: '0',
  },

  agendaTop: {
    display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px',
  },

  priorityBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.06em',
    borderRadius: '4px', padding: '2px 6px',
  },

  agendaClient: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#0F172A',
    flex: 1,
  },

  agendaDue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8',
  },

  agendaDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#64748B', lineHeight: '1.4',
  },

  sectionDivider: {
    padding: '8px 18px',
    backgroundColor: '#FAFAF8',
    borderTop: '1px solid #F1F5F9',
    borderBottom: '1px solid #F1F5F9',
  },

  sectionLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em',
  },

  followupItem: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '10px 18px', gap: '12px',
  },

  followupLeft: {
    display: 'flex', alignItems: 'center', gap: '8px',
  },

  followupBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600',
    color: '#64748B', backgroundColor: '#F1F5F9',
    borderRadius: '4px', padding: '2px 6px',
  },

  followupName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
  },

  followupRight: {
    display: 'flex', alignItems: 'center', gap: '10px',
  },

  noContactChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#D0342C', backgroundColor: 'rgba(208,52,44,0.08)',
    borderRadius: '4px', padding: '2px 7px',
  },

  followupDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10.5px', color: '#94A3B8',
  },

  // ── Reviews ──

  viewAllBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#94A3B8',
    background: 'none', border: 'none', cursor: 'pointer',
    transition: 'color 120ms ease', padding: 0,
  },

  reviewRow: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '10px 18px',
  },

  reviewName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
    flex: 1, cursor: 'pointer',
    textDecoration: 'underline', textDecorationColor: 'transparent',
    transition: 'text-decoration-color 150ms ease',
  },

  reviewDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#64748B',
  },

  statusBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    borderRadius: '20px', padding: '2px 8px',
  },

  // ── Notifications ──

  unreadBadge: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: '18px', height: '18px',
    backgroundColor: '#D0342C', color: '#FFFFFF',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700',
    borderRadius: '50%',
  },

  markAllBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '500',
    color: '#6366F1', background: 'none', border: 'none',
    cursor: 'pointer', transition: 'color 120ms ease', padding: 0,
  },

  notifItem: {
    display: 'flex', alignItems: 'flex-start', gap: '10px',
    padding: '12px 16px',
    transition: 'background-color 120ms ease',
    position: 'relative',
  },

  notifIcon: {
    width: '32px', height: '32px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },

  notifBody: { flex: 1, minWidth: 0 },

  notifText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12.5px', fontWeight: '500',
    color: '#0F172A', lineHeight: '1.4',
    marginBottom: '3px',
  },

  notifTime: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10.5px', color: '#94A3B8',
  },

  unreadDot: {
    position: 'absolute', top: '16px', right: '14px',
    width: '6px', height: '6px', borderRadius: '50%',
    backgroundColor: '#D0342C', flexShrink: 0,
  },
}
