const PAGE_TITLES = {
  home:            'Home',
  clients:         'Clients',
  tasks:           'Tasks',
  leads:           'Pipeline',
  training:        'Training',
  aiEmail:         'AI Email Drafts',
  meetingPrep:     'Meeting Prep',
  notifications:   'Alerts',
  clientProfile:   'Client Profile',
  traineeOverview: 'Trainee Overview',
}

export default function AgentTopbar({ activePage, role = 'agent' }) {
  const isLeadAgent = role === 'lead_agent'
  const name     = isLeadAgent ? 'Ari Johnson' : 'Marcus Webb'
  const initials = isLeadAgent ? 'AJ'          : 'MW'

  const raw = localStorage.getItem('vf_agent_last_login')
  const lastLoginLabel = raw
    ? new Date(raw).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : null

  return (
    <header style={styles.topbar}>
      <div style={styles.pageTitle}>
        {PAGE_TITLES[activePage]}
      </div>

      <div style={styles.right}>
        {lastLoginLabel && (
          <>
            <div style={styles.lastLogin}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6B6A63' }}>
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <span>Last login: {lastLoginLabel}</span>
            </div>
            <div style={styles.divider} />
          </>
        )}

        <div style={styles.userChip}>
          <div style={styles.userAvatar}>{initials}</div>
          <div style={styles.userName}>{name}</div>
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
    backgroundColor: '#C47F5A',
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
