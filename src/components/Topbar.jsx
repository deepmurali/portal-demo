/**
 * Topbar.jsx — Top navigation bar for the authenticated dashboard.
 * Shows current page title, user avatar, and last-login timestamp.
 */

const PAGE_TITLES = {
  overview:  'Overview',
  policies:  'My Policies',
  documents: 'Documents',
  advisor:   'My Advisor',
}

export default function Topbar({ activePage }) {
  return (
    <header style={styles.topbar}>
      {/* ── Page title ── */}
      <div style={styles.pageTitle}>
        {PAGE_TITLES[activePage]}
      </div>

      {/* ── Right section ── */}
      <div style={styles.right}>
        {/* Last login */}
        <div style={styles.lastLogin}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6B6A63' }}>
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <span>Last login: June 2, 2026</span>
        </div>

        {/* Divider */}
        <div style={styles.divider} />

        {/* User chip */}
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
    position: 'sticky',
    top: 0,
    zIndex: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 60px',
    height: '56px',
    backgroundColor: 'rgba(250, 249, 246, 0.92)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderBottom: '1px solid #E8E6DF',
  },

  pageTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#6B6A63',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },

  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },

  lastLogin: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#6B6A63',
  },

  divider: {
    width: '1px',
    height: '18px',
    backgroundColor: '#E8E6DF',
  },

  userChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  userAvatar: {
    width: '28px',
    height: '28px',
    backgroundColor: '#1A1A18',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '600',
    color: '#FAF9F6',
    letterSpacing: '0.02em',
    flexShrink: 0,
  },

  userName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#1A1A18',
  },
}
