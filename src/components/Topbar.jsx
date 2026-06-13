import { useState, useEffect, useRef } from 'react'
import { IconBell, IconShield, IconFile, IconCalendar } from './icons'

const PAGE_TITLES = {
  overview:  'Overview',
  policies:  'My Policies',
  documents: 'Documents',
  advisor:   'My Advisor',
}

const NOTIFICATIONS = [
  {
    Icon: IconFile,
    iconBg: 'rgba(99,102,241,0.08)',
    iconColor: '#6366F1',
    text: 'Annual Review Summary 2025 is now available in your Documents',
    time: 'May 14, 2026',
  },
  {
    Icon: IconCalendar,
    iconBg: 'rgba(14,165,233,0.08)',
    iconColor: '#0EA5E9',
    text: 'Your next annual review is scheduled for March 12, 2027',
    time: 'Apr 30, 2026',
  },
  {
    Icon: IconShield,
    iconBg: 'rgba(99,102,241,0.08)',
    iconColor: '#6366F1',
    text: 'IUL cash value reached $24,300 — up $1,200 this month',
    time: 'May 1, 2026',
  },
]

function NotificationsPanel() {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(3)
  const [hoverBtn, setHoverBtn] = useState(false)
  const [hoverMarkRead, setHoverMarkRead] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    function handleOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  function toggle() { setOpen(o => !o) }
  function markAllRead() { setUnread(0); setOpen(false) }

  return (
    <div ref={ref} style={styles.wrap}>
      <button
        onClick={toggle}
        onMouseEnter={() => setHoverBtn(true)}
        onMouseLeave={() => setHoverBtn(false)}
        style={{ ...styles.bellBtn, ...(hoverBtn ? styles.bellBtnHover : {}) }}
        aria-label="Notifications"
      >
        <IconBell size={16} color={open || hoverBtn ? '#0F172A' : '#64748B'} />
        {unread > 0 && <span style={styles.badge}>{unread}</span>}
      </button>

      {open && (
        <div className="notif-panel" style={styles.panel}>
          <div style={styles.panelHeader}>
            <span style={styles.panelTitle}>Notifications</span>
            {unread > 0 && (
              <button
                onClick={markAllRead}
                onMouseEnter={() => setHoverMarkRead(true)}
                onMouseLeave={() => setHoverMarkRead(false)}
                style={{ ...styles.markRead, ...(hoverMarkRead ? styles.markReadHover : {}) }}
              >
                Mark all read
              </button>
            )}
          </div>

          {NOTIFICATIONS.map(({ Icon, iconBg, iconColor, text, time }, i) => (
            <div key={i} style={styles.item}>
              <div style={{ ...styles.itemIcon, backgroundColor: iconBg }}>
                <Icon size={14} color={iconColor} />
              </div>
              <div style={styles.itemBody}>
                <p style={styles.itemText}>{text}</p>
                <span style={styles.itemTime}>{time}</span>
              </div>
              {i < unread && <div style={styles.unreadDot} />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Topbar({ activePage }) {
  const raw = localStorage.getItem('fp_last_login')
  const lastLoginLabel = raw
    ? new Date(raw).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : null

  return (
    <header style={styles.topbar}>
      <div style={styles.pageTitle}>
        {PAGE_TITLES[activePage]}
      </div>

      <div style={styles.right}>
        <div style={styles.demoBadge}>
          <span style={styles.demoDot} />
          Demo Mode
        </div>

        <div style={styles.divider} />

        {lastLoginLabel && (
          <>
            <div style={styles.lastLogin}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#64748B' }}>
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <span>Last login: {lastLoginLabel}</span>
            </div>
            <div style={styles.divider} />
          </>
        )}

        <NotificationsPanel />

        <div style={styles.divider} />

        <div style={styles.userChip}>
          <div style={styles.userAvatar}>SC</div>
          <div style={styles.userName}>Sarah Chen</div>
        </div>
      </div>
    </header>
  )
}

const styles = {
  topbar: {
    position: 'fixed',
    top: 0,
    left: '240px',
    right: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 60px',
    height: '56px',
    backgroundColor: 'rgba(248,249,250,0.92)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderBottom: '1px solid #E2E8F0',
  },

  pageTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },

  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },

  demoBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '3px 10px',
    backgroundColor: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '20px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6366F1',
  },

  demoDot: {
    display: 'inline-block',
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    backgroundColor: '#6366F1',
    flexShrink: 0,
  },

  lastLogin: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#64748B',
  },

  divider: {
    width: '1px',
    height: '18px',
    backgroundColor: '#E2E8F0',
  },

  userChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  userAvatar: {
    width: '28px',
    height: '28px',
    backgroundColor: '#0F172A',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '600',
    color: '#F8F9FA',
    letterSpacing: '0.02em',
    flexShrink: 0,
  },

  userName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#0F172A',
  },

  wrap: { position: 'relative' },

  bellBtn: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    transition: 'background-color 120ms, border-color 120ms',
    padding: 0,
  },

  bellBtnHover: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },

  badge: {
    position: 'absolute',
    top: '-5px',
    right: '-5px',
    minWidth: '16px',
    height: '16px',
    padding: '0 4px',
    backgroundColor: '#D0342C',
    borderRadius: '8px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    border: '1.5px solid #F8F9FA',
    boxSizing: 'border-box',
  },

  panel: {
    position: 'absolute',
    top: 'calc(100% + 10px)',
    right: 0,
    width: '320px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(15,23,42,0.10), 0 2px 6px rgba(15,23,42,0.06)',
    overflow: 'hidden',
    zIndex: 100,
  },

  panelHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderBottom: '1px solid #F1F5F9',
  },

  panelTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '0.01em',
  },

  markRead: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '500',
    color: '#6366F1',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '2px 0',
    transition: 'color 120ms',
  },

  markReadHover: { color: '#4F46E5' },

  item: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '12px 16px',
    borderBottom: '1px solid #F8FAFC',
    position: 'relative',
  },

  itemIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: '1px',
  },

  itemBody: { flex: 1, minWidth: 0 },

  itemText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12.5px',
    fontWeight: '500',
    color: '#0F172A',
    lineHeight: '1.45',
    margin: '0 0 3px 0',
    paddingRight: '12px',
  },

  itemTime: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10.5px',
    color: '#94A3B8',
  },

  unreadDot: {
    position: 'absolute',
    top: '16px',
    right: '14px',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#D0342C',
    flexShrink: 0,
  },
}
