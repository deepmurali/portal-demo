/**
 * App.jsx — Root component for Visionary Financial portals.
 * Routes between client portal (Dashboard) and agent portal (AgentDashboard).
 */

import { useState } from 'react'
import './App.css'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import AgentDashboard from './agent/AgentDashboard'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('vf_auth') === 'true'
  })

  const [isAgentAuthenticated, setIsAgentAuthenticated] = useState(() => {
    return localStorage.getItem('vf_agent_auth') === 'true'
  })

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

  const handleLogout = () => {
    localStorage.removeItem('vf_auth')
    setIsAuthenticated(false)
  }

  const handleAgentLogout = () => {
    localStorage.removeItem('vf_agent_auth')
    setIsAgentAuthenticated(false)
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
      <Login onLogin={handleLogin} onAgentLogin={handleAgentLogin} />
    </div>
  )
}
