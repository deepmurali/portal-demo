/**
 * AgentDashboard.jsx — Main authenticated layout for the Agent Portal.
 * Fixed sidebar · sticky topbar · page transitions · param-based navigation
 */

import { useState } from 'react'
import AgentSidebar from './AgentSidebar'
import AgentTopbar  from './AgentTopbar'

import AgentHome          from './pages/AgentHome'
import AgentClients       from './pages/AgentClients'
import AgentTasks         from './pages/AgentTasks'
import AgentLeads         from './pages/AgentLeads'
import AgentTraining      from './pages/AgentTraining'
import AgentEmailDraft    from './pages/AgentEmailDraft'
import AgentMeetingPrep   from './pages/AgentMeetingPrep'
import AgentNotifications from './pages/AgentNotifications'
import AgentClientProfile from './pages/AgentClientProfile'
import TraineeOverview    from './pages/TraineeOverview'

const SIDEBAR_PAGES = ['home', 'clients', 'tasks', 'leads', 'training', 'aiEmail', 'meetingPrep', 'notifications', 'traineeOverview']

const PAGE_MAP = {
  home:            AgentHome,
  clients:         AgentClients,
  tasks:           AgentTasks,
  leads:           AgentLeads,
  training:        AgentTraining,
  aiEmail:         AgentEmailDraft,
  meetingPrep:     AgentMeetingPrep,
  notifications:   AgentNotifications,
  clientProfile:   AgentClientProfile,
  traineeOverview: TraineeOverview,
}

export default function AgentDashboard({ onLogout, role = 'agent' }) {
  const [activePage, setActivePage] = useState('home')
  const [pageParams, setPageParams] = useState({})
  const [visible,    setVisible]    = useState(true)

  function handleNavigate(pageId, params = {}) {
    if (pageId === activePage && JSON.stringify(params) === JSON.stringify(pageParams)) return
    setVisible(false)
    setTimeout(() => {
      setActivePage(pageId)
      setPageParams(params)
      setVisible(true)
      document.getElementById('agent-main-content')?.scrollTo({ top: 0 })
    }, 120)
  }

  const Component = PAGE_MAP[activePage] || AgentHome

  return (
    <div style={styles.layout}>

      <AgentSidebar
        activePage={SIDEBAR_PAGES.includes(activePage) ? activePage : 'clients'}
        onNavigate={handleNavigate}
        onLogout={onLogout}
        role={role}
      />

      <div style={styles.mainColumn}>

        <AgentTopbar activePage={activePage} role={role} />

        <main id="agent-main-content" style={styles.main}>
          <div
            style={{
              ...styles.pageWrapper,
              opacity:   visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(4px)',
              transition: 'opacity 150ms cubic-bezier(0.23,1,0.32,1), transform 150ms cubic-bezier(0.23,1,0.32,1)',
            }}
          >
            <Component onNavigate={handleNavigate} params={pageParams} />
          </div>
        </main>

      </div>
    </div>
  )
}

const styles = {
  layout: {
    display: 'flex',
    height: '100vh',
    overflow: 'hidden',
    backgroundColor: '#F8F9FA',
  },

  mainColumn: {
    marginLeft: '240px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    overflow: 'hidden',
  },

  main: {
    flex: 1,
    overflowY: 'auto',
    backgroundColor: '#F8F9FA',
    paddingTop: '56px',
  },

  pageWrapper: {
    padding: '40px 48px 64px',
    maxWidth: '1200px',
  },
}
