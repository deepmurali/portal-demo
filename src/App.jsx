/**
 * App.jsx — Root component for Visionary Financial portals.
 * Four roles: client → Dashboard, agent/lead_agent → AgentDashboard,
 * admin → AdminDashboard
 */

import { useState } from 'react'
import './App.css'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import AgentDashboard from './agent/AgentDashboard'
import AdminDashboard from './admin/AdminDashboard'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    localStorage.getItem('vf_auth') === 'true'
  )
  const [isAgentAuthenticated, setIsAgentAuthenticated] = useState(() =>
    localStorage.getItem('vf_agent_auth') === 'true'
  )
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() =>
    localStorage.getItem('vf_admin_auth') === 'true'
  )
  const [agentRole, setAgentRole] = useState(() =>
    localStorage.getItem('vf_agent_role') || 'agent'
  )

  // ── Login handlers ────────────────────────────────────────────────────────

  const handleLogin = () => {
    localStorage.setItem('vf_auth', 'true')
    localStorage.setItem('vf_last_login', new Date().toISOString())
    setIsAuthenticated(true)
  }

  const handleAgentLogin = (role = 'agent') => {
    localStorage.setItem('vf_agent_auth', 'true')
    localStorage.setItem('vf_agent_role', role)
    localStorage.setItem('vf_agent_last_login', new Date().toISOString())
    setIsAgentAuthenticated(true)
    setAgentRole(role)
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
    localStorage.removeItem('vf_agent_role')
    setIsAgentAuthenticated(false)
  }

  const handleAdminLogout = () => {
    localStorage.removeItem('vf_admin_auth')
    setIsAdminAuthenticated(false)
  }

  // ── Role-based routing: admin > agent > client ────────────────────────────

  if (isAdminAuthenticated) {
    return (
      <div style={{ height: '100%', minHeight: '100vh' }}>
        <AdminDashboard onLogout={handleAdminLogout} />
      </div>
    )
  }

  if (isAgentAuthenticated) {
    return (
      <div style={{ height: '100%', minHeight: '100vh' }}>
        <AgentDashboard onLogout={handleAgentLogout} role={agentRole} />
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
      />
    </div>
  )
}
