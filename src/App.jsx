/**
 * App.jsx — Root component for Visionary Financial portals.
 * Four roles: client → Dashboard, agent → AgentDashboard,
 * admin → AdminDashboard, owner → OwnerDashboard
 * Auth persisted in localStorage per role. Bad state → redirected to correct portal.
 */

import { useState } from 'react'
import './App.css'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import AgentDashboard from './agent/AgentDashboard'
import AdminDashboard from './admin/AdminDashboard'
import OwnerDashboard from './owner/OwnerDashboard'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('vf_auth') === 'true'
  })

  const [isAgentAuthenticated, setIsAgentAuthenticated] = useState(() => {
    return localStorage.getItem('vf_agent_auth') === 'true'
  })

  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState(() => {
    return localStorage.getItem('vf_owner_auth') === 'true'
  })

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return localStorage.getItem('vf_admin_auth') === 'true'
  })

  // ── Login handlers ────────────────────────────────────────────────────────

  const handleLogin = () => {
    localStorage.setItem('vf_auth', 'true')
    localStorage.setItem('vf_last_login', new Date().toISOString())
    setIsAuthenticated(true)
  }

  const handleAgentLogin = () => {
    localStorage.setItem('vf_agent_auth', 'true')
    localStorage.setItem('vf_agent_last_login', new Date().toISOString())
    setIsAgentAuthenticated(true)
  }

  const handleOwnerLogin = () => {
    localStorage.setItem('vf_owner_auth', 'true')
    localStorage.setItem('vf_owner_last_login', new Date().toISOString())
    setIsOwnerAuthenticated(true)
  }

  const handleAdminLogin = () => {
    localStorage.setItem('vf_admin_auth', 'true')
    localStorage.setItem('vf_admin_last_login', new Date().toISOString())
    setIsAdminAuthenticated(true)
  }

  // ── Logout handlers ───────────────────────────────────────────────────────

  const handleLogout = () => {
    localStorage.removeItem('vf_auth')
    setIsAuthenticated(false)
  }

  const handleAgentLogout = () => {
    localStorage.removeItem('vf_agent_auth')
    setIsAgentAuthenticated(false)
  }

  const handleOwnerLogout = () => {
    localStorage.removeItem('vf_owner_auth')
    setIsOwnerAuthenticated(false)
  }

  const handleAdminLogout = () => {
    localStorage.removeItem('vf_admin_auth')
    setIsAdminAuthenticated(false)
  }

  // ── Role-based routing: admin > owner > agent > client ────────────────────

  if (isAdminAuthenticated) {
    return (
      <div style={{ height: '100%', minHeight: '100vh' }}>
        <AdminDashboard onLogout={handleAdminLogout} />
      </div>
    )
  }

  if (isOwnerAuthenticated) {
    return (
      <div style={{ height: '100%', minHeight: '100vh' }}>
        <OwnerDashboard onLogout={handleOwnerLogout} />
      </div>
    )
  }

  if (isAgentAuthenticated) {
    return (
      <div style={{ height: '100%', minHeight: '100vh' }}>
        <AgentDashboard onLogout={handleAgentLogout} />
      </div>
    )
  }

  if (isAuthenticated) {
    return (
      <div style={{ height: '100%', minHeight: '100vh' }}>
        <Dashboard onLogout={handleLogout} />
      </div>
    )
  }

  return (
    <div style={{ height: '100%', minHeight: '100vh' }}>
      <Login
        onLogin={handleLogin}
        onAgentLogin={handleAgentLogin}
        onAdminLogin={handleAdminLogin}
        onOwnerLogin={handleOwnerLogin}
      />
    </div>
  )
}
