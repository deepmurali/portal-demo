import { IconHome, IconUsers, IconClipboard, IconUserPlus, IconBookOpen, IconLogOut, IconSparkle, IconCalendar, IconBell } from '../components/icons'
import { tasksByAgent, leadsByAgent, notificationsForAgent } from '../data/mockData'

const AGENT_ID    = 'a-001'
const openTasks   = tasksByAgent(AGENT_ID).filter(t => !t.completed).length
const pipeLeads   = leadsByAgent(AGENT_ID).filter(l => !['Converted','Closed Lost'].includes(l.status)).length
const unreadNotif = notificationsForAgent(AGENT_ID).filter(n => !n.read).length

const NAV_ITEMS = [
  { id: 'home',          label: 'Home',         Icon: IconHome,      badge: null },
  { id: 'clients',       label: 'Clients',      Icon: IconUsers,     badge: null },
  { id: 'tasks',         label: 'Tasks',        Icon: IconClipboard, badge: openTasks > 0 ? String(openTasks) : null },
  { id: 'leads',         label: 'Leads',        Icon: IconUserPlus,  badge: pipeLeads > 0 ? String(pipeLeads) : null },
  { id: 'training',      label: 'Training',     Icon: IconBookOpen,  badge: null },
  { id: 'notifications', label: 'Alerts',       Icon: IconBell,      badge: unreadNotif > 0 ? String(unreadNotif) : null },
  { id: 'aiEmail',       label: 'AI Drafts',    Icon: IconSparkle,   badge: null },
  { id: 'meetingPrep',   label: 'Meeting Prep', Icon: IconCalendar,  badge: null },
]

function IconTrainees({ size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  )
}

function NavButton({ id, label, Icon, badge, isActive, onNavigate }) {
  return (
    <button
      onClick={() => onNavigate(id)}
      style={{ ...styles.navItem, ...(isActive ? styles.navItemActive : {}) }}
      onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)' }}
      onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
      aria-current={isActive ? 'page' : undefined}
    >
      <span style={{ ...styles.activeBorder, opacity: isActive ? 1 : 0 }} />
      <span style={{ ...styles.navIcon, color: isActive ? '#C47F5A' : 'rgba(250,249,246,0.5)' }}>
        <Icon size={18} color="currentColor" />
      </span>
      <span style={{
        ...styles.navLabel,
        color: isActive ? '#FAF9F6' : 'rgba(250,249,246,0.6)',
        fontWeight: isActive ? '500' : '400',
      }}>
        {label}
      </span>
      {badge && <span style={styles.navBadge}>{badge}</span>}
    </button>
  )
}

export default function AgentSidebar({ activePage, onNavigate, onLogout, role = 'agent' }) {
  const isLeadAgent = role === 'lead_agent'
  const chipName     = isLeadAgent ? 'Ari Johnson'          : 'Marcus Webb'
  const chipInitials = isLeadAgent ? 'AJ'                   : 'MW'
  const chipRole     = isLeadAgent ? 'Lead Agent'           : 'Financial Professional'
  const visibleNavItems = isLeadAgent
    ? NAV_ITEMS.filter(item => item.id !== 'training')
    : NAV_ITEMS

  return (
    <aside style={styles.sidebar}>

      {/* ── Logo ── */}
      <div style={styles.logoArea}>
        <div style={styles.logoMark}>
          <span style={styles.logoMonogram}>VF</span>
        </div>
        <div>
          <div style={styles.logoName}>Visionary Financial</div>
          <div style={styles.logoTagline}>Agent Portal</div>
        </div>
      </div>

      <div style={styles.divider} />

      {/* ── Main nav ── */}
      <nav style={styles.nav} role="navigation" aria-label="Agent navigation">
        {visibleNavItems.map(({ id, label, Icon, badge }) => (
          <NavButton
            key={id} id={id} label={label} Icon={Icon} badge={badge}
            isActive={activePage === id} onNavigate={onNavigate}
          />
        ))}
      </nav>

      {/* ── Lead Agent: Trainee section ── */}
      {isLeadAgent && (
        <>
          <div style={styles.sectionDivider} />
          <div style={styles.sectionLabel}>Training</div>
          <nav style={styles.nav}>
            <NavButton
              id="traineeOverview" label="Trainee Overview"
              Icon={IconTrainees} badge={null}
              isActive={activePage === 'traineeOverview'} onNavigate={onNavigate}
            />
          </nav>
        </>
      )}

      <div style={{ flex: 1 }} />

      {/* ── Identity chip ── */}
      <div style={styles.agentChip}>
        <div style={styles.agentAvatar}>{chipInitials}</div>
        <div style={styles.agentInfo}>
          <div style={styles.agentName}>{chipName}</div>
          <div style={styles.agentRole}>{chipRole}</div>
        </div>
        <div style={styles.onlineDot} title="Active" />
      </div>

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
    position: 'fixed', top: 0, left: 0, bottom: 0, width: '240px',
    backgroundColor: '#1A1A18', display: 'flex', flexDirection: 'column',
    padding: '24px 0 20px', zIndex: 50, borderRight: '1px solid rgba(255,255,255,0.06)',
  },
  logoArea: { display: 'flex', alignItems: 'center', gap: '12px', padding: '0 20px', marginBottom: '4px' },
  logoMark: {
    width: '36px', height: '36px', backgroundColor: '#C47F5A', borderRadius: '9px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  logoMonogram: {
    fontFamily: "'Playfair Display', Georgia, serif", fontSize: '14px', fontWeight: '700',
    color: '#FAF9F6', letterSpacing: '0.02em', lineHeight: 1, userSelect: 'none',
  },
  logoName: {
    fontFamily: "'Playfair Display', Georgia, serif", fontSize: '14px', fontWeight: '600',
    color: '#FAF9F6', letterSpacing: '-0.01em', lineHeight: '1.2',
  },
  logoTagline: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: 'rgba(250,249,246,0.4)',
    letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: '500', marginTop: '1px',
  },
  divider: { borderTop: '1px solid rgba(255,255,255,0.07)', margin: '16px 0' },
  sectionDivider: { borderTop: '1px solid rgba(255,255,255,0.07)', margin: '10px 0 4px' },
  sectionLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700',
    color: 'rgba(250,249,246,0.3)', letterSpacing: '0.08em', textTransform: 'uppercase',
    padding: '0 24px 6px',
  },
  nav: { display: 'flex', flexDirection: 'column', gap: '2px', padding: '0 12px' },
  navItem: {
    display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px',
    borderRadius: '8px', border: 'none', backgroundColor: 'transparent',
    cursor: 'pointer', width: '100%', textAlign: 'left',
    position: 'relative', transition: 'background-color 150ms ease', overflow: 'hidden',
  },
  navItemActive: { backgroundColor: 'rgba(196, 127, 90, 0.12)' },
  activeBorder: {
    position: 'absolute', left: 0, top: '6px', bottom: '6px', width: '3px',
    backgroundColor: '#C47F5A', borderRadius: '0 3px 3px 0', transition: 'opacity 150ms ease',
  },
  navIcon: { display: 'flex', alignItems: 'center', flexShrink: 0, transition: 'color 150ms ease' },
  navLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', flex: 1, transition: 'color 150ms ease' },
  navBadge: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    minWidth: '18px', height: '18px', padding: '0 5px',
    backgroundColor: '#C47F5A', color: '#FAF9F6', borderRadius: '9px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700',
    letterSpacing: '0.02em', flexShrink: 0,
  },
  agentChip: {
    display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px',
    margin: '0 12px', backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: '10px', border: '1px solid rgba(255,255,255,0.07)', width: 'calc(100% - 24px)',
  },
  agentAvatar: {
    width: '34px', height: '34px', backgroundColor: '#C47F5A', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '600',
    color: '#FAF9F6', flexShrink: 0, letterSpacing: '0.02em',
  },
  agentInfo: { flex: 1, minWidth: 0 },
  agentName: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', color: '#FAF9F6',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  agentRole: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: 'rgba(250,249,246,0.4)', marginTop: '1px' },
  onlineDot: {
    width: '8px', height: '8px', backgroundColor: '#6DBF93', borderRadius: '50%',
    flexShrink: 0, boxShadow: '0 0 0 2px rgba(109,191,147,0.2)',
  },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
    border: 'none', backgroundColor: 'transparent', cursor: 'pointer',
    width: '100%', textAlign: 'left', transition: 'background-color 150ms ease', marginTop: '4px',
  },
  logoutLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: 'rgba(250,249,246,0.4)' },
}
