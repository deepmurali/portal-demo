import { useState } from 'react'
import { notificationsForAdmin } from '../../data/mockData'
import { IconBookOpen, IconBriefcase, IconClipboard, IconMail } from '../../components/icons'

const SEED = notificationsForAdmin()

const TYPE_META = {
  task:     { icon: IconClipboard, color: '#6366F1', bg: 'rgba(99,102,241,0.12)', label: 'Task', navId: 'tasks' },
  lead:     { icon: IconBriefcase, color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)', label: 'Lead', navId: 'leads' },
  training: { icon: IconBookOpen, color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)', label: 'Training', navId: 'training' },
  message:  { icon: IconMail, color: '#0F172A', bg: 'rgba(15,23,42,0.08)', label: 'Message', navId: 'messages' },
}

export default function AdminAlerts({ onNavigate }) {
  const [alerts, setAlerts] = useState(SEED)
  const [activeFilter, setActiveFilter] = useState('all')

  const unreadCount = alerts.filter(alert => !alert.read).length

  function markRead(id) {
    setAlerts(prev => prev.map(alert => alert.id === id ? { ...alert, read: true } : alert))
  }

  function handleClick(alert) {
    markRead(alert.id)
    const meta = TYPE_META[alert.type]
    if (meta?.navId && onNavigate) onNavigate(meta.navId)
  }

  const filtered = alerts.filter(alert => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'unread') return !alert.read
    return alert.type === activeFilter
  })

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Admin Alerts</h1>
          <p style={styles.sub}>
            {unreadCount > 0
              ? `${unreadCount} unread operational alert${unreadCount === 1 ? '' : 's'}`
              : 'All caught up on operations alerts'}
          </p>
        </div>
      </div>

      <div style={styles.filters}>
        {['all', 'unread', 'training', 'task', 'lead'].map(filterId => {
          const active = activeFilter === filterId
          const label = filterId === 'all'
            ? 'All'
            : filterId === 'unread'
            ? 'Unread'
            : TYPE_META[filterId]?.label || filterId

          return (
            <button
              key={filterId}
              type="button"
              style={{
                ...styles.filterButton,
                ...(active ? styles.filterButtonActive : {}),
              }}
              onClick={() => setActiveFilter(filterId)}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div style={styles.list}>
        {filtered.map((alert, index) => {
          const meta = TYPE_META[alert.type] || TYPE_META.task
          const Icon = meta.icon
          return (
            <div
              key={alert.id}
              style={{
                ...styles.row,
                borderBottom: index === filtered.length - 1 ? 'none' : '1px solid #F5F4F0',
                backgroundColor: alert.read ? '#FFFFFF' : 'rgba(14,165,233,0.03)',
              }}
              onClick={() => handleClick(alert)}
              onMouseEnter={event => { event.currentTarget.style.backgroundColor = '#F7FBF8' }}
              onMouseLeave={event => { event.currentTarget.style.backgroundColor = alert.read ? '#FFFFFF' : 'rgba(14,165,233,0.03)' }}
            >
              <div style={styles.readDotWrap}>
                {!alert.read && <div style={styles.readDot} />}
              </div>
              <div style={{ ...styles.iconWrap, backgroundColor: meta.bg }}>
                <Icon size={16} color={meta.color} />
              </div>
              <div style={styles.body}>
                <div style={styles.message}>{alert.message}</div>
                <div style={styles.metaRow}>
                  <span style={{ ...styles.typeTag, color: meta.color, backgroundColor: meta.bg }}>
                    {meta.label}
                  </span>
                  <span style={styles.timestamp}>{alert.timestamp}</span>
                </div>
              </div>
              <div style={styles.chevron}>›</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  page: { maxWidth: '820px' },
  header: { marginBottom: '22px' },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.02em',
    marginBottom: '6px',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#64748B',
  },
  filters: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '18px',
  },
  filterButton: {
    border: '1px solid #E2E8F0',
    borderRadius: '20px',
    backgroundColor: '#F8F9FA',
    color: '#64748B',
    cursor: 'pointer',
    padding: '6px 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
  },
  filterButtonActive: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
    color: '#F8F9FA',
  },
  list: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  row: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '16px 18px',
    cursor: 'pointer',
    transition: 'background-color 120ms ease',
  },
  readDotWrap: {
    width: '18px',
    paddingTop: '2px',
    display: 'flex',
    justifyContent: 'center',
  },
  readDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#0EA5E9',
  },
  iconWrap: {
    width: '36px',
    height: '36px',
    borderRadius: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: { flex: 1, minWidth: 0 },
  message: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#0F172A',
    lineHeight: '1.45',
    marginBottom: '6px',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  typeTag: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    borderRadius: '4px',
    padding: '2px 6px',
  },
  timestamp: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#94A3B8',
  },
  chevron: {
    fontSize: '18px',
    color: '#C5C3BB',
    alignSelf: 'center',
  },
}
