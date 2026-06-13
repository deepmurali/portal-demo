/**
 * AgentNotifications.jsx — Notification center for Marcus Webb (a-001)
 *
 * 6 notifications seeded from mockData (4 unread, 2 read).
 * Filter tabs: All · Unread · Tasks · Leads · Messages · Training · Policy
 * Click row → marks as read + navigates to the relevant page.
 * "Mark all read" clears the unread badge in the sidebar.
 */

import { useState } from 'react'
import { notificationsForAgent } from '../../data/mockData'
import { IconBell, IconBookOpen, IconBriefcase, IconCalendar, IconClipboard, IconFile, IconMail, IconShield } from '../../components/icons'

const SEED = notificationsForAgent('a-001')

// Type display metadata + where to navigate on click
const TYPE_META = {
  task:     { icon: IconClipboard, color: '#6366F1', bg: 'rgba(99,102,241,0.12)', label: 'Task',     navId: 'tasks'    },
  lead:     { icon: IconBriefcase, color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)',  label: 'Lead',     navId: 'leads'    },
  message:  { icon: IconMail, color: '#0F172A', bg: 'rgba(15,23,42,0.08)',  label: 'Message',  navId: 'messages' },
  training: { icon: IconBookOpen, color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)',  label: 'Training', navId: 'training' },
  policy:   { icon: IconShield, color: '#6366F1', bg: 'rgba(99,102,241,0.12)', label: 'Policy',   navId: 'clients'  },
  document: { icon: IconFile, color: '#64748B', bg: 'rgba(107,106,99,0.1)', label: 'Document', navId: 'clients'  },
  review:   { icon: IconCalendar, color: '#6366F1', bg: 'rgba(99,102,241,0.12)', label: 'Review',   navId: 'clients'  },
}

const FILTER_TYPES = ['task', 'lead', 'message', 'training', 'policy']

export default function AgentNotifications({ onNavigate }) {
  const [notifs,     setNotifs]     = useState(SEED)
  const [activeFilter, setFilter]   = useState('all') // 'all' | 'unread' | type

  const unreadCount = notifs.filter(n => !n.read).length

  function markRead(id) {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  function markAllRead() {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })))
  }

  function handleClick(notif) {
    markRead(notif.id)
    const meta = TYPE_META[notif.type]
    if (meta?.navId && onNavigate) onNavigate(meta.navId)
  }

  const filtered = notifs.filter(n => {
    if (activeFilter === 'unread') return !n.read
    if (activeFilter === 'all')    return true
    return n.type === activeFilter
  })

  const countFor = (f) => {
    if (f === 'all')    return notifs.length
    if (f === 'unread') return notifs.filter(n => !n.read).length
    return notifs.filter(n => n.type === f).length
  }

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Notifications</h1>
          <p style={s.pageSub}>
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
              : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            style={s.markAllBtn}
            onClick={markAllRead}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F8F9FA'}
          >
            Mark all read
          </button>
        )}
      </div>

      {/* ── Filter pills ── */}
      <div style={s.filterRow}>
        {[
          { id: 'all',    label: 'All' },
          { id: 'unread', label: 'Unread' },
          ...FILTER_TYPES.map(t => ({ id: t, label: TYPE_META[t]?.label ?? t })),
        ].map(f => {
          const count = countFor(f.id)
          const active = activeFilter === f.id
          return (
            <button
              key={f.id}
              style={{ ...s.filterPill, ...(active ? s.filterPillActive : {}) }}
              onClick={() => setFilter(f.id)}
              onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor = '#F1F5F9' }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor = '#F8F9FA' }}
            >
              {f.label}
              {count > 0 && (
                <span style={{
                  ...s.pillCount,
                  backgroundColor: active ? 'rgba(255,255,255,0.25)' : '#E2E8F0',
                  color: active ? '#F8F9FA' : '#64748B',
                }}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ── Notification list ── */}
      <div style={s.list}>
        {filtered.length === 0 ? (
          <div style={s.empty}>
            <div style={{ opacity: 0.18, marginBottom: '12px' }}>
              <IconBell size={32} color="#94A3B8" />
            </div>
            <div style={s.emptyTitle}>No notifications here</div>
            <div style={s.emptySub}>
              {activeFilter === 'unread' ? 'You\'re all caught up!' : 'Nothing in this category yet.'}
            </div>
          </div>
        ) : (
          filtered.map((notif, i) => {
            const meta = TYPE_META[notif.type] ?? TYPE_META.task
            const Icon = meta.icon
            return (
              <div
                key={notif.id}
                style={{
                  ...s.row,
                  backgroundColor: notif.read ? '#FFFFFF' : 'rgba(99,102,241,0.03)',
                  borderBottom: i < filtered.length - 1 ? '1px solid #F5F4F0' : 'none',
                }}
                onClick={() => handleClick(notif)}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FDFCFA'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = notif.read ? '#FFFFFF' : 'rgba(99,102,241,0.03)'}
              >
                {/* Unread dot */}
                <div style={{ width: '20px', flexShrink: 0, display: 'flex', justifyContent: 'center', paddingTop: '2px' }}>
                  {!notif.read && <div style={s.unreadDot} />}
                </div>

                {/* Type icon */}
                <div style={{ ...s.typeIcon, backgroundColor: meta.bg }}>
                  <Icon size={15} color={meta.color} />
                </div>

                {/* Content */}
                <div style={s.content}>
                  <div style={{ ...s.message, fontWeight: notif.read ? '400' : '500' }}>
                    {notif.message}
                  </div>
                  <div style={s.meta}>
                    <span style={{ ...s.typeTag, color: meta.color, backgroundColor: meta.bg }}>
                      {meta.label}
                    </span>
                    <span style={s.timestamp}>{notif.timestamp}</span>
                    <span style={s.navHint}>→ View {meta.label}</span>
                  </div>
                </div>

                {/* Chevron */}
                <div style={s.chevron}>›</div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

const s = {
  page: { maxWidth: '760px' },

  pageHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '24px',
  },
  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px', fontWeight: '600', color: '#0F172A',
    letterSpacing: '-0.02em', marginBottom: '6px',
  },
  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#64748B',
  },
  markAllBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#64748B',
    border: '1px solid #E2E8F0', backgroundColor: '#F8F9FA',
    borderRadius: '8px', padding: '8px 16px', cursor: 'pointer',
    transition: 'background-color 150ms ease', whiteSpace: 'nowrap',
  },

  filterRow: {
    display: 'flex', gap: '6px', flexWrap: 'wrap',
    marginBottom: '20px',
  },
  filterPill: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#64748B',
    backgroundColor: '#F8F9FA', border: '1px solid #E2E8F0',
    borderRadius: '20px', padding: '5px 11px',
    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px',
    transition: 'background-color 150ms ease',
  },
  filterPillActive: {
    backgroundColor: '#6366F1', color: '#F8F9FA',
    borderColor: '#6366F1',
  },
  pillCount: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px', fontWeight: '600',
    borderRadius: '20px', padding: '1px 5px', minWidth: '16px',
    textAlign: 'center',
  },

  list: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '14px', overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },

  row: {
    display: 'flex', alignItems: 'flex-start', gap: '12px',
    padding: '16px 18px', cursor: 'pointer',
    transition: 'background-color 100ms ease',
  },
  unreadDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    backgroundColor: '#6366F1',
    boxShadow: '0 0 0 2px rgba(99,102,241,0.2)',
  },
  typeIcon: {
    width: '36px', height: '36px', borderRadius: '9px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  content: { flex: 1, minWidth: 0 },
  message: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#0F172A', lineHeight: '1.4',
    marginBottom: '5px',
  },
  meta: {
    display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap',
  },
  typeTag: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700', letterSpacing: '0.04em',
    textTransform: 'uppercase', borderRadius: '4px', padding: '2px 6px',
  },
  timestamp: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8',
  },
  navHint: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#6366F1', fontWeight: '500',
    marginLeft: 'auto',
  },
  chevron: {
    color: '#C5C3BB', fontSize: '16px', flexShrink: 0,
    alignSelf: 'center',
  },

  empty: {
    padding: '64px 32px', textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', fontWeight: '500', color: '#64748B', marginBottom: '6px',
  },
  emptySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#94A3B8',
  },
}
