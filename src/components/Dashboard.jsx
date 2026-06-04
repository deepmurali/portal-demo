/**
 * Dashboard.jsx — Main authenticated layout.
 * Renders the fixed sidebar + sticky topbar + scrollable content area.
 * Routes between Overview, Policies, Documents, and Advisor views.
 */

import { useState, useRef } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Overview from './Overview'
import Policies from './Policies'
import Documents from './Documents'
import Advisor from './Advisor'

const PAGES = {
  overview:  { Component: Overview  },
  policies:  { Component: Policies  },
  documents: { Component: Documents },
  advisor:   { Component: Advisor   },
}

export default function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('overview')
  const [visible, setVisible] = useState(true)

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
      <div style={styles.mainColumn}>

        {/* Sticky topbar */}
        <Topbar activePage={activePage} />

        {/* Scrollable content */}
        <main id="main-content" style={styles.main}>
          <div
            style={{
              ...styles.pageWrapper,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(4px)',
              transition: 'opacity 150ms ease, transform 150ms ease',
            }}
          >
            {/* Pass onNavigate so child pages can trigger navigation */}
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
    minHeight: '100vh',
    backgroundColor: '#FAF9F6',
  },

  mainColumn: {
    marginLeft: '240px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
  },

  main: {
    flex: 1,
    overflowY: 'auto',
    backgroundColor: '#FAF9F6',
  },

  pageWrapper: {
    padding: '48px 60px 64px',
    maxWidth: '1060px',
  },
}
