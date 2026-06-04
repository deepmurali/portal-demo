/**
 * Dashboard.jsx — Main authenticated layout.
 * Renders the fixed sidebar + sticky topbar + scrollable content area.
 * Routes between Overview, Policies, Documents, and Advisor views.
 */

import { useState, useEffect } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Overview from './Overview'
import Policies from './Policies'
import Documents from './Documents'
import Advisor from './Advisor'
import AIChatPanel from './AIChatPanel'

const PAGES = {
  overview:  { Component: Overview  },
  policies:  { Component: Policies  },
  documents: { Component: Documents },
  advisor:   { Component: Advisor   },
}

export default function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('overview')
  const [visible, setVisible] = useState(true)
  const [aiPanelOpen, setAiPanelOpen] = useState(() => window.innerWidth > 1300)

  // Auto-collapse AI panel on narrow viewports
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1300px)')
    const handle = (e) => { if (e.matches) setAiPanelOpen(false) }
    mq.addEventListener('change', handle)
    return () => mq.removeEventListener('change', handle)
  }, [])

  // Trigger a brief fade transition on page change
  const handleNavigate = (pageId) => {
    if (pageId === activePage) return
    setVisible(false)
    setTimeout(() => {
      setActivePage(pageId)
      setVisible(true)
      document.getElementById('main-content')?.scrollTo({ top: 0 })
    }, 120)
  }

  const { Component } = PAGES[activePage]

  return (
    <div style={styles.layout}>

      {/* ── Fixed sidebar ─────────────────────── */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={onLogout}
      />

      {/* ── Main column ───────────────────────── */}
      <div style={{
        ...styles.mainColumn,
        marginRight: aiPanelOpen ? '360px' : 0,
        transition: 'margin-right 280ms cubic-bezier(0.32, 0.72, 0, 1)',
      }}>

        {/* Sticky topbar */}
        <Topbar activePage={activePage} />

        {/* Scrollable content */}
        <main id="main-content" style={styles.main}>
          <div
            style={{
              ...styles.pageWrapper,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(4px)',
              transition: 'opacity 150ms cubic-bezier(0.23, 1, 0.32, 1), transform 150ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            {/* Pass onNavigate so child pages can trigger navigation */}
            <Component onNavigate={handleNavigate} />
          </div>
        </main>

      </div>

      {/* ── Persistent AI chat sidebar ── */}
      <AIChatPanel open={aiPanelOpen} onToggle={() => setAiPanelOpen(p => !p)} />


    </div>
  )
}

// ── Dashboard styles ──────────────────────────────────────────────────────────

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
    maxWidth: '1060px',
  },

}
