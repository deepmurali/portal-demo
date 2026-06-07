/**
 * AgentDashboard.jsx — Main authenticated layout for the Visionary Financial Agent Portal.
 * Mirrors Dashboard.jsx structure exactly — same sidebar/topbar/page-transition pattern.
 */

import { useState } from 'react'
import AgentSidebar from './AgentSidebar'
import AgentTopbar from './AgentTopbar'
import AgentOverview from './pages/AgentOverview'
import AgentClients from './pages/AgentClients'
import AgentTasks from './pages/AgentTasks'
import AgentLeads from './pages/AgentLeads'
import AgentTraining from './pages/AgentTraining'
import AgentMessages from './pages/AgentMessages'

const PAGES = {
  overview: { Component: AgentOverview },
  clients:  { Component: AgentClients  },
  tasks:    { Component: AgentTasks    },
  leads:    { Component: AgentLeads    },
  training: { Component: AgentTraining },
  messages: { Component: AgentMessages },
}

export default function AgentDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('overview')
  const [visible, setVisible] = useState(true)

  const handleNavigate = (pageId) => {
    if (pageId === activePage) return
    setVisible(false)
    setTimeout(() => {
      setActivePage(pageId)
      setVisible(true)
      document.getElementById('agent-main-content')?.scrollTo({ top: 0 })
    }, 120)
  }

  const { Component } = PAGES[activePage]

  return (
    <div style={styles.layout}>

      {/* ── Fixed sidebar ── */}
      <AgentSidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={onLogout}
      />

      {/* ── Main column ── */}
      <div style={styles.mainColumn}>

        <AgentTopbar activePage={activePage} />

        <main id="agent-main-content" style={styles.main}>
          <div
            style={{
              ...styles.pageWrapper,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(4px)',
              transition: 'opacity 150ms cubic-bezier(0.23, 1, 0.32, 1), transform 150ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            <Component onNavigate={handleNavigate} />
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
    backgroundColor: '#FAF9F6',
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
    backgroundColor: '#FAF9F6',
    paddingTop: '56px',
  },

  pageWrapper: {
    padding: '48px 60px 64px',
    maxWidth: '1100px',
  },
}
