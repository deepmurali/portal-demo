/**
 * Sidebar.jsx — Fixed left navigation for the Visionary Financial dashboard.
 * Dark background with active state highlighting using the clay accent.
 */

import { IconHome, IconShield, IconFolder, IconUser, IconLogOut } from './icons'

const NAV_ITEMS = [
  { id: 'overview',  label: 'Overview',    Icon: IconHome },
  { id: 'policies',  label: 'My Policies', Icon: IconShield },
  { id: 'documents', label: 'Documents',   Icon: IconFolder },
  { id: 'advisor',   label: 'My Advisor',  Icon: IconUser },
]

export default function Sidebar({ activePage, onNavigate, onLogout }) {
  return (
    <aside style={styles.sidebar}>

      {/* ── Logo ─────────────────────────────── */}
      <div style={styles.logoArea}>
        <div style={styles.logoMark}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <text x="3" y="18" fontFamily="'Playfair Display', serif" fontSize="14" fontWeight="700" fill="#FAF9F6">VF</text>
          </svg>
        </div>
        <div>
          <div style={styles.logoName}>Visionary Financial</div>
          <div style={styles.logoTagline}>Client Portal</div>
        </div>
      </div>

      {/* ── Divider ──────────────────────────── */}
      <div style={styles.divider} />

      {/* ── Navigation ───────────────────────── */}
      <nav style={styles.nav} role="navigation" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activePage === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              style={{
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
              }}
              onMouseEnter={e => { if (!isActive) Object.assign(e.currentTarget.style, styles.navItemHoverOn) }}
              onMouseLeave={e => { if (!isActive) Object.assign(e.currentTarget.style, styles.navItemHoverOff) }}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Active left-border indicator */}
              <span style={{
                ...styles.activeBorder,
                opacity: isActive ? 1 : 0,
              }} />

              <span style={{
                ...styles.navIcon,
                color: isActive ? '#C47F5A' : 'rgba(250,249,246,0.5)',
              }}>
                <Icon size={18} color="currentColor" />
              </span>

              <span style={{
                ...styles.navLabel,
                color: isActive ? '#FAF9F6' : 'rgba(250,249,246,0.6)',
                fontWeight: isActive ? '500' : '400',
              }}>
                {label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* ── Spacer ───────────────────────────── */}
      <div style={{ flex: 1 }} />

      {/* ── Advisor info at bottom ───────────── */}
      <div style={styles.advisorChip}>
        <div style={styles.advisorAvatar}>KT</div>
        <div style={styles.advisorInfo}>
          <div style={styles.advisorName}>Kassandra Talavera</div>
          <div style={styles.advisorRole}>Your Advisor</div>
        </div>
        <div style={styles.onlineDot} title="Available" />
      </div>

      {/* ── Divider ──────────────────────────── */}
      <div style={styles.divider} />

      {/* ── Logout ───────────────────────────── */}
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

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    width: '240px',
    backgroundColor: '#1A1A18',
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
    padding: '0 20px 0 20px',
    marginBottom: '4px',
  },

  logoMark: {
    width: '36px',
    height: '36px',
    backgroundColor: '#C47F5A',
    borderRadius: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  logoName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#FAF9F6',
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
    backgroundColor: 'rgba(196, 127, 90, 0.12)',
  },

  navItemHoverOn: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },

  navItemHoverOff: {
    backgroundColor: 'transparent',
  },

  // Left-edge accent bar for active item
  activeBorder: {
    position: 'absolute',
    left: 0,
    top: '6px',
    bottom: '6px',
    width: '3px',
    backgroundColor: '#C47F5A',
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
    transition: 'color 150ms ease, font-weight 150ms ease',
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
    position: 'relative',
  },

  advisorAvatar: {
    width: '34px',
    height: '34px',
    backgroundColor: '#C47F5A',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    color: '#FAF9F6',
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
    color: '#FAF9F6',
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
    backgroundColor: '#4ADE80',
    borderRadius: '50%',
    flexShrink: 0,
    boxShadow: '0 0 0 2px rgba(74,222,128,0.2)',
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
    borderRadius: '0',
    transition: 'background-color 150ms ease',
    marginTop: '4px',
  },

  logoutLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: 'rgba(250,249,246,0.4)',
  },
}
