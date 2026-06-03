/**
 * Dashboard.jsx — Main authenticated layout.
 * Renders the fixed sidebar + scrollable content area.
 * Routes between Overview, Policies, Documents, and Advisor views.
 */

import { useState, useEffect, useRef } from 'react'
import Sidebar from './Sidebar'
import Overview from './Overview'
import Policies from './Policies'
import Documents from './Documents'
import Advisor from './Advisor'

// Map page IDs to their title and component
const PAGES = {
  overview:  { title: 'Overview',    Component: Overview  },
  policies:  { title: 'My Policies', Component: Policies  },
  documents: { title: 'Documents',   Component: Documents },
  advisor:   { title: 'My Advisor',  Component: Advisor   },
}

export default function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('overview')
  const [visible, setVisible] = useState(true)
  const prevPage = useRef(activePage)

  // Trigger a brief fade transition on page change
  const handleNavigate = (pageId) => {
    if (pageId === activePage) return
    setVisible(false)
    setTimeout(() => {
      setActivePage(pageId)
      prevPage.current = pageId
      setVisible(true)
      // Scroll main content to top
      document.getElementById('main-content')?.scrollTo({ top: 0 })
    }, 120)
  }

  const { Component } = PAGES[activePage]

  return (
    <div style={styles.layout}>

      {/* ── Sidebar ───────────────────────────── */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={onLogout}
      />

      {/* ── Main content area ─────────────────── */}
      <main id="main-content" style={styles.main}>
        <div
          style={{
            ...styles.pageWrapper,
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(4px)',
            transition: 'opacity 150ms ease, transform 150ms ease',
          }}
        >
          <Component />
        </div>
      </main>

    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#FAF9F6',
  },

  main: {
    marginLeft: '240px',       // offset for fixed sidebar
    flex: 1,
    overflowY: 'auto',
    height: '100vh',
    backgroundColor: '#FAF9F6',
  },

  pageWrapper: {
    padding: '52px 60px',
    maxWidth: '1060px',
  },
}
