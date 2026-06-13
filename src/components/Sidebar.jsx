import { IconHome, IconShield, IconFolder, IconUser, IconLogOut } from './icons'

const NAV_ITEMS = [
  { id: 'overview',  label: 'Overview',    Icon: IconHome,   badge: null },
  { id: 'policies',  label: 'My Policies', Icon: IconShield, badge: null },
  { id: 'documents', label: 'Documents',   Icon: IconFolder, badge: '1'  },
  { id: 'advisor',   label: 'My Advisor',  Icon: IconUser,   badge: null },
]

export default function Sidebar({ activePage, onNavigate, onLogout }) {
  return (
    <aside style={styles.sidebar}>

      {/* ── Logo ── */}
      <div style={styles.logoArea}>
        <div style={styles.logoMark}>
          <span style={styles.logoMonogram}>FP</span>
        </div>
        <div>
          <div style={styles.logoName}>FinPortal Pro</div>
          <div style={styles.logoTagline}>Client Portal</div>
        </div>
      </div>

      <div style={styles.divider} />

      {/* ── Navigation ── */}
      <nav style={styles.nav} role="navigation" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, Icon, badge }) => {
          const isActive = activePage === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              style={{
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)' }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
              aria-current={isActive ? 'page' : undefined}
            >
              <span style={{ ...styles.activeBorder, opacity: isActive ? 1 : 0 }} />
              <span style={{ ...styles.navIcon, color: isActive ? '#6366F1' : 'rgba(250,249,246,0.5)' }}>
                <Icon size={18} color="currentColor" />
              </span>
              <span style={{
                ...styles.navLabel,
                color: isActive ? '#F8F9FA' : 'rgba(250,249,246,0.6)',
                fontWeight: isActive ? '500' : '400',
              }}>
                {label}
              </span>
              {badge && <span style={styles.navBadge}>{badge}</span>}
            </button>
          )
        })}
      </nav>

      <div style={{ flex: 1 }} />

      {/* ── Advisor chip ── */}
      <button
        style={styles.advisorChip}
        onClick={() => onNavigate('advisor')}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.07)'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)'}
        aria-label="Go to My Advisor"
      >
        <div style={styles.advisorAvatar}>SM</div>
        <div style={styles.advisorInfo}>
          <div style={styles.advisorName}>Sarah Mitchell</div>
          <div style={styles.advisorRole}>Your Advisor</div>
        </div>
        <div style={styles.onlineDot} title="Available Mon–Fri" />
      </button>

      <div style={styles.divider} />

      {/* ── Logout ── */}
      <button
        style={styles.logoutBtn}
        onClick={onLogout}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        aria-label="Sign out"
      >
        <IconLogOut size={16} color="rgba(250,249,246,0.45)" />
        <span style={styles.logoutLabel}>Sign Out</span>
      </button>

    </aside>
  )
}

const styles = {
  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    width: '240px',
    backgroundColor: '#0F172A',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 0 20px',
    zIndex: 50,
    borderRight: '1px solid rgba(255,255,255,0.06)',
  },

  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0 20px',
    marginBottom: '4px',
  },

  logoMark: {
    width: '36px',
    height: '36px',
    backgroundColor: '#6366F1',
    borderRadius: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  logoMonogram: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    color: '#F8F9FA',
    letterSpacing: '0.02em',
    lineHeight: 1,
    userSelect: 'none',
  },

  logoName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    color: '#F8F9FA',
    letterSpacing: '-0.01em',
    lineHeight: '1.2',
  },

  logoTagline: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: 'rgba(250,249,246,0.4)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    fontWeight: '500',
    marginTop: '1px',
  },

  divider: {
    borderTop: '1px solid rgba(255,255,255,0.07)',
    margin: '16px 0',
  },

  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    padding: '0 12px',
  },

  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    width: '100%',
    textAlign: 'left',
    position: 'relative',
    transition: 'background-color 150ms ease',
    overflow: 'hidden',
  },

  navItemActive: {
    backgroundColor: 'rgba(99,102,241,0.15)',
  },

  activeBorder: {
    position: 'absolute',
    left: 0,
    top: '6px',
    bottom: '6px',
    width: '3px',
    backgroundColor: '#6366F1',
    borderRadius: '0 3px 3px 0',
    transition: 'opacity 150ms ease',
  },

  navIcon: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    transition: 'color 150ms ease',
  },

  navLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    flex: 1,
    transition: 'color 150ms ease',
  },

  navBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '18px',
    height: '18px',
    padding: '0 5px',
    backgroundColor: '#6366F1',
    color: '#F8F9FA',
    borderRadius: '9px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '0.02em',
    flexShrink: 0,
  },

  advisorChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    margin: '0 12px',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.07)',
    cursor: 'pointer',
    width: 'calc(100% - 24px)',
    textAlign: 'left',
    transition: 'background-color 150ms ease',
  },

  advisorAvatar: {
    width: '34px',
    height: '34px',
    backgroundColor: '#6366F1',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    color: '#F8F9FA',
    flexShrink: 0,
    letterSpacing: '0.02em',
  },

  advisorInfo: {
    flex: 1,
    minWidth: 0,
  },

  advisorName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#F8F9FA',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  advisorRole: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: 'rgba(250,249,246,0.4)',
    marginTop: '1px',
  },

  onlineDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#6DBF93',
    borderRadius: '50%',
    flexShrink: 0,
    boxShadow: '0 0 0 2px rgba(109,191,147,0.2)',
  },

  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    width: '100%',
    textAlign: 'left',
    transition: 'background-color 150ms ease',
    marginTop: '4px',
  },

  logoutLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: 'rgba(250,249,246,0.4)',
  },
}
