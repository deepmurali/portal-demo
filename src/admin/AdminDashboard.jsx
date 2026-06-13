import { useState } from 'react'
import { IconLock, IconLogOut } from '../components/icons'
import CsvImportModal from '../components/CsvImportModal'
import { ADMIN, notificationsForAdmin } from '../data/mockData'
import AdminOverview from './pages/AdminOverview'
import AdminAgents from './pages/AdminAgents'
import AdminClients from './pages/AdminClients'
import AdminTasks from './pages/AdminTasks'
import AdminTraining from './pages/AdminTraining'
import AdminLeads from './pages/AdminLeads'
import AdminOnboarding from './pages/AdminOnboarding'
import AdminAlerts from './pages/AdminAlerts'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'agents', label: 'Agents' },
  { id: 'clients', label: 'All Clients' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'training', label: 'Training' },
  { id: 'leads', label: 'Leads' },
  { id: 'onboarding', label: 'Onboarding' },
  { id: 'alerts', label: 'Alerts' },
]

function AdminTopbar({ activePage }) {
  const unreadAlerts = notificationsForAdmin().filter(notification => !notification.read).length
  const pageTitle = NAV_ITEMS.find(item => item.id === activePage)?.label ?? 'Overview'

  return (
    <header style={topbarStyles.root}>
      <div style={topbarStyles.pageTitle}>{pageTitle}</div>
      <div style={topbarStyles.right}>
        <div style={topbarStyles.demoBadge}>
          <span style={topbarStyles.demoDot} />
          Demo Mode
        </div>
        <div style={topbarStyles.divider} />
        {unreadAlerts > 0 && (
          <div style={topbarStyles.alertChip}>
            <span style={topbarStyles.alertDot} />
            {unreadAlerts} alert{unreadAlerts === 1 ? '' : 's'}
          </div>
        )}
        <div style={topbarStyles.divider} />
        <div style={topbarStyles.userChip}>
          <div style={topbarStyles.avatar}>{ADMIN.initials}</div>
          <div>
            <div style={topbarStyles.userName}>{ADMIN.name}</div>
            <div style={topbarStyles.userRole}>{ADMIN.role}</div>
          </div>
        </div>
      </div>
    </header>
  )
}

const topbarStyles = {
  root: {
    position: 'fixed',
    top: 0,
    left: '240px',
    right: 0,
    zIndex: 100,
    height: '56px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 40px',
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
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  alertChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    borderRadius: '20px',
    backgroundColor: 'rgba(14,165,233,0.1)',
    color: '#0EA5E9',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
  },
  alertDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#0EA5E9',
  },
  divider: {
    width: '1px',
    height: '18px',
    backgroundColor: '#E2E8F0',
  },
  userChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#0EA5E9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    color: '#F8F9FA',
  },
  userName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
  },
  userRole: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
  },
}

export default function AdminDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('overview')
  const [showImport, setShowImport] = useState(false)

  function renderPage() {
    switch (activePage) {
      case 'overview':
        return <AdminOverview onImportClick={() => setShowImport(true)} />
      case 'agents':
        return <AdminAgents />
      case 'clients':
        return <AdminClients />
      case 'tasks':
        return <AdminTasks />
      case 'training':
        return <AdminTraining onImportClick={() => setShowImport(true)} />
      case 'leads':
        return <AdminLeads />
      case 'onboarding':
        return <AdminOnboarding />
      case 'alerts':
        return <AdminAlerts onNavigate={setActivePage} />
      default:
        return <AdminOverview onImportClick={() => setShowImport(true)} />
    }
  }

  return (
    <div style={styles.root}>
      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={styles.logoMark}>
            <span style={styles.logoMonogram}>FP</span>
          </div>
          <div>
            <div style={styles.logoName}>FinPortal Pro</div>
            <div style={styles.logoTagline}>Admin Portal</div>
          </div>
        </div>

        <div style={styles.divider} />

        <nav style={styles.nav}>
          {NAV_ITEMS.map(item => {
            const isActive = item.id === activePage
            return (
              <button
                key={item.id}
                type="button"
                style={{ ...styles.navItem, ...(isActive ? styles.navItemActive : {}) }}
                onClick={() => setActivePage(item.id)}
                onMouseEnter={event => {
                  if (!isActive) event.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'
                }}
                onMouseLeave={event => {
                  if (!isActive) event.currentTarget.style.backgroundColor = 'transparent'
                }}
              >
                <span style={{ ...styles.activeBorder, opacity: isActive ? 1 : 0 }} />
                <span
                  style={{
                    ...styles.navLabel,
                    color: isActive ? '#F8F9FA' : 'rgba(250,249,246,0.62)',
                    fontWeight: isActive ? '600' : '400',
                  }}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </nav>

        <div style={{ flex: 1 }} />

        <div style={styles.userCard}>
          <div style={styles.userAvatar}>{ADMIN.initials}</div>
          <div style={styles.userInfo}>
            <div style={styles.userName}>{ADMIN.name}</div>
            <div style={styles.userRole}>{ADMIN.role}</div>
          </div>
          <div style={styles.onlineDot} />
        </div>

        <div style={styles.divider} />

        <button
          type="button"
          style={styles.logoutButton}
          onClick={onLogout}
          onMouseEnter={event => { event.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)' }}
          onMouseLeave={event => { event.currentTarget.style.backgroundColor = 'transparent' }}
        >
          <IconLogOut size={16} color="rgba(250,249,246,0.5)" />
          <span style={styles.logoutLabel}>Sign Out</span>
        </button>
      </aside>

      <div style={styles.main}>
        <AdminTopbar activePage={activePage} />
        <main style={styles.content}>
          <div style={styles.banner}>
            <span style={styles.bannerIcon}><IconLock size={14} color="#0EA5E9" /></span>
            <span style={styles.bannerText}>All client data is encrypted in transit and at rest.</span>
          </div>
          {renderPage()}
        </main>
      </div>

      <CsvImportModal isOpen={showImport} onClose={() => setShowImport(false)} />
    </div>
  )
}

const styles = {
  root: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#F8F9FA',
  },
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
    borderRight: '1px solid rgba(255,255,255,0.06)',
    zIndex: 50,
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0 20px',
    marginBottom: '4px',
  },
  logoMark: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    backgroundColor: '#0EA5E9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMonogram: {
    fontFamily: "''DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '700',
    color: '#F8F9FA',
  },
  logoName: {
    fontFamily: "''DM Sans', sans-serif",
    fontSize: '17px',
    fontWeight: '600',
    color: '#F8F9FA',
    letterSpacing: '-0.01em',
  },
  logoTagline: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: 'rgba(250,249,246,0.58)',
    marginTop: '2px',
  },
  divider: {
    height: '1px',
    backgroundColor: 'rgba(255,255,255,0.08)',
    margin: '18px 20px',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  navItem: {
    position: 'relative',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    textAlign: 'left',
    padding: '10px 20px 10px 28px',
    transition: 'background-color 150ms ease',
  },
  navItemActive: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  activeBorder: {
    position: 'absolute',
    top: '8px',
    bottom: '8px',
    left: '12px',
    width: '3px',
    borderRadius: '999px',
    backgroundColor: '#0EA5E9',
    transition: 'opacity 150ms ease',
  },
  navLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    transition: 'color 150ms ease',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '0 20px',
  },
  userAvatar: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    backgroundColor: '#0EA5E9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#F8F9FA',
  },
  userInfo: {
    minWidth: 0,
  },
  userName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#F8F9FA',
  },
  userRole: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: 'rgba(250,249,246,0.58)',
  },
  onlineDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#0EA5E9',
    boxShadow: '0 0 0 4px rgba(14,165,233,0.18)',
    marginLeft: 'auto',
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    padding: '10px 20px',
    transition: 'background-color 150ms ease',
  },
  logoutLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: 'rgba(250,249,246,0.65)',
  },
  main: {
    marginLeft: '240px',
    flex: 1,
    minWidth: 0,
  },
  content: {
    padding: '84px 40px 48px',
  },
  banner: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 14px',
    borderRadius: '12px',
    border: '1px solid rgba(14,165,233,0.16)',
    backgroundColor: 'rgba(14,165,233,0.08)',
    color: '#0EA5E9',
    marginBottom: '20px',
  },
  bannerIcon: {
    fontSize: '14px',
  },
  bannerText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
  },
}
