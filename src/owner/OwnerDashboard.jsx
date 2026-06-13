/**
 * OwnerDashboard.jsx — Layout shell for the Owner portal.
 * Fixed 240px sidebar + sticky topbar + scrollable main.
 * Sarah Mitchell's command center.
 */

import { useState } from 'react'
import { IconLogOut } from '../components/icons'
import CsvImportModal from '../components/CsvImportModal'
import OwnerOverview       from './pages/OwnerOverview'
import OwnerAgents         from './pages/OwnerAgents'
import OwnerClients        from './pages/OwnerClients'
import OwnerLeads          from './pages/OwnerLeads'
import OwnerTasks          from './pages/OwnerTasks'
import OwnerTraining       from './pages/OwnerTraining'
import OwnerMessages       from './pages/OwnerMessages'
import OwnerNotifications  from './pages/OwnerNotifications'
import OwnerSettings       from './pages/OwnerSettings'
import { MESSAGES, notificationsForOwner } from '../data/mockData'

// ─────────────────────────────────────────────────────────────────────────────
// Nav config
// ─────────────────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: 'overview',       label: 'Overview',       },
  { id: 'agents',         label: 'My Agents',      },
  { id: 'clients',        label: 'All Clients',    },
  { id: 'leads',          label: 'Pipeline',       },
  { id: 'tasks',          label: 'Tasks',          },
  { id: 'training',       label: 'Training',       },
  { id: 'messages',       label: 'Messages',       },
  { id: 'notifications',  label: 'Alerts',         },
  { id: 'settings',       label: 'Settings',       },
]

// ─────────────────────────────────────────────────────────────────────────────
// Stub page (for nav items not yet built)
// ─────────────────────────────────────────────────────────────────────────────

function StubPage({ title }) {
  return (
    <div style={stub.wrap} className="fade-in">
      <h2 style={stub.title}>{title}</h2>
      <p style={stub.sub}>This section is being built — it'll be live in the next prompt.</p>
    </div>
  )
}

const stub = {
  wrap: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    minHeight: '60vh', textAlign: 'center', gap: '12px',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px', fontWeight: '600', color: '#0F172A',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', color: '#64748B', lineHeight: '1.6',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// Topbar
// ─────────────────────────────────────────────────────────────────────────────

function OwnerTopbar({ activePage }) {
  const unreadMsgs  = MESSAGES.filter(m => m.recipientId === 'u-owner' && m.unread).length
  const ownerAlerts = notificationsForOwner().filter(n => !n.read).length
  const label = NAV_ITEMS.find(n => n.id === activePage)?.label ?? 'Overview'

  return (
    <header style={ts.topbar}>
      <div style={ts.pageTitle}>{label}</div>
      <div style={ts.right}>
        <div style={ts.demoBadge}>
          <span style={ts.demoDot} />
          Demo Mode
        </div>
        <div style={ts.divider} />
        {ownerAlerts > 0 && (
          <div style={ts.alertChip}>
            <span style={ts.alertDot} />
            {ownerAlerts} alert{ownerAlerts > 1 ? 's' : ''}
          </div>
        )}
        <div style={ts.divider} />
        <div style={ts.userChip}>
          <div style={ts.avatar}>SM</div>
          <span style={ts.userName}>Sarah Mitchell</span>
          <span style={ts.userRole}>Owner</span>
        </div>
      </div>
    </header>
  )
}

const ts = {
  topbar: {
    position: 'fixed', top: 0, left: '240px', right: 0, zIndex: 100,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 48px', height: '56px',
    backgroundColor: 'rgba(248,249,250,0.92)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderBottom: '1px solid #E2E8F0',
  },
  pageTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600',
    color: '#64748B', letterSpacing: '0.04em', textTransform: 'uppercase',
  },
  right: { display: 'flex', alignItems: 'center', gap: '14px' },
  demoBadge: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', backgroundColor: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '20px', fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#6366F1' },
  demoDot: { display: 'inline-block', width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#6366F1', flexShrink: 0 },
  alertChip: {
    display: 'flex', alignItems: 'center', gap: '6px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#D0342C',
    backgroundColor: 'rgba(208,52,44,0.08)',
    borderRadius: '20px', padding: '4px 10px',
  },
  alertDot: {
    display: 'inline-block',
    width: '6px', height: '6px', borderRadius: '50%',
    backgroundColor: '#D0342C',
  },
  divider: { width: '1px', height: '18px', backgroundColor: '#E2E8F0' },
  userChip: { display: 'flex', alignItems: 'center', gap: '8px' },
  avatar: {
    width: '28px', height: '28px',
    backgroundColor: '#6366F1', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600', color: '#F8F9FA',
  },
  userName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
  },
  userRole: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8',
    backgroundColor: '#F1F5F9', borderRadius: '4px', padding: '1px 6px',
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// Main layout
// ─────────────────────────────────────────────────────────────────────────────

export default function OwnerDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('overview')
  const [showImport, setShowImport] = useState(false)

  function renderPage() {
    switch (activePage) {
      case 'overview':      return <OwnerOverview onImportClick={() => setShowImport(true)} />
      case 'agents':        return <OwnerAgents />
      case 'clients':       return <OwnerClients />
      case 'leads':         return <OwnerLeads />
      case 'tasks':         return <OwnerTasks />
      case 'training':      return <OwnerTraining />
      case 'messages':      return <OwnerMessages />
      case 'notifications': return <OwnerNotifications onNavigate={id => setActivePage(id)} />
      case 'settings':      return <OwnerSettings />
      default:              return <StubPage title={NAV_ITEMS.find(n => n.id === activePage)?.label} />
    }
  }

  return (
    <div style={styles.root}>

      {/* ── Sidebar ──────────────────────────────────────── */}
      <aside style={styles.sidebar}>

        <div style={styles.logoArea}>
          <div style={styles.logoMark}><span style={styles.logoMonogram}>FP</span></div>
          <div>
            <div style={styles.logoName}>FinPortal Pro</div>
            <div style={styles.logoTagline}>Owner Portal</div>
          </div>
        </div>

        <div style={styles.divider} />

        <nav style={styles.nav}>
          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = activePage === id
            return (
              <button
                key={id}
                onClick={() => setActivePage(id)}
                style={{ ...styles.navItem, ...(isActive ? styles.navItemActive : {}) }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)' }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
              >
                <span style={{ ...styles.activeBorder, opacity: isActive ? 1 : 0 }} />
                <span style={{
                  ...styles.navLabel,
                  color: isActive ? '#F8F9FA' : 'rgba(248,249,250,0.6)',
                  fontWeight: isActive ? '500' : '400',
                }}>
                  {label}
                </span>
              </button>
            )
          })}
        </nav>

        <div style={{ flex: 1 }} />

        {/* Owner chip */}
        <div style={styles.ownerChip}>
          <div style={styles.ownerAvatar}>SM</div>
          <div style={styles.ownerInfo}>
            <div style={styles.ownerName}>Sarah Mitchell</div>
            <div style={styles.ownerRole}>Owner</div>
          </div>
          <div style={styles.onlineDot} />
        </div>

        <div style={styles.divider} />

        <button
          style={styles.logoutBtn}
          onClick={onLogout}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <IconLogOut size={16} color="rgba(250,249,246,0.45)" />
          <span style={styles.logoutLabel}>Sign Out</span>
        </button>
      </aside>

      {/* ── Main ─────────────────────────────────────────── */}
      <div style={styles.main}>
        <OwnerTopbar activePage={activePage} />
        <main style={styles.content}>
          {renderPage()}
        </main>
      </div>
      <CsvImportModal isOpen={showImport} onClose={() => setShowImport(false)} />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Layout styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = {
  root: {
    display: 'flex', minHeight: '100vh',
    backgroundColor: '#F8F9FA',
  },

  sidebar: {
    position: 'fixed', top: 0, left: 0, bottom: 0,
    width: '240px', backgroundColor: '#0F172A',
    display: 'flex', flexDirection: 'column',
    padding: '24px 0 20px', zIndex: 50,
    borderRight: '1px solid rgba(255,255,255,0.06)',
  },

  logoArea: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '0 20px', marginBottom: '4px',
  },

  logoMark: {
    width: '36px', height: '36px', backgroundColor: '#6366F1',
    borderRadius: '9px', display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },

  logoMonogram: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '14px', fontWeight: '700',
    color: '#F8F9FA', letterSpacing: '0.02em', lineHeight: 1, userSelect: 'none',
  },

  logoName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '14px', fontWeight: '600',
    color: '#F8F9FA', letterSpacing: '-0.01em', lineHeight: '1.2',
  },

  logoTagline: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: 'rgba(248,249,250,0.4)',
    letterSpacing: '0.05em', textTransform: 'uppercase',
    fontWeight: '500', marginTop: '1px',
  },

  divider: { borderTop: '1px solid rgba(255,255,255,0.07)', margin: '16px 0' },

  nav: {
    display: 'flex', flexDirection: 'column', gap: '2px', padding: '0 12px',
  },

  navItem: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '10px 12px', borderRadius: '8px',
    border: 'none', backgroundColor: 'transparent',
    cursor: 'pointer', width: '100%', textAlign: 'left',
    position: 'relative', transition: 'background-color 150ms ease', overflow: 'hidden',
  },

  navItemActive: { backgroundColor: 'rgba(99,102,241,0.12)' },

  activeBorder: {
    position: 'absolute', left: 0, top: '6px', bottom: '6px',
    width: '3px', backgroundColor: '#6366F1',
    borderRadius: '0 3px 3px 0', transition: 'opacity 150ms ease',
  },

  navLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', flex: 1, transition: 'color 150ms ease',
  },

  ownerChip: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '12px 16px', margin: '0 12px',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: '10px', border: '1px solid rgba(255,255,255,0.07)',
  },

  ownerAvatar: {
    width: '34px', height: '34px', backgroundColor: '#6366F1',
    borderRadius: '50%', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0,
  },

  ownerInfo: { flex: 1, minWidth: 0 },

  ownerName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#F8F9FA',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },

  ownerRole: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: 'rgba(248,249,250,0.4)', marginTop: '1px',
  },

  onlineDot: {
    width: '8px', height: '8px', backgroundColor: '#6DBF93',
    borderRadius: '50%', flexShrink: 0,
    boxShadow: '0 0 0 2px rgba(109,191,147,0.2)',
  },

  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '10px 20px', border: 'none',
    backgroundColor: 'transparent', cursor: 'pointer',
    width: '100%', textAlign: 'left',
    transition: 'background-color 150ms ease', marginTop: '4px',
  },

  logoutLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: 'rgba(248,249,250,0.4)',
  },

  main: {
    marginLeft: '240px', flex: 1,
    display: 'flex', flexDirection: 'column', minHeight: '100vh',
  },

  content: {
    marginTop: '56px',
    padding: '40px 48px',
    flex: 1,
  },
}
