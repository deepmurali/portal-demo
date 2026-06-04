/**
 * App.jsx — Root component for Visionary Financial Client Portal
 * Handles auth state and routing between Login and Dashboard views.
 */

import { useState } from 'react'
import './App.css'
import Login from './components/Login'
import Dashboard from './components/Dashboard'

export default function App() {
  // Persist login state across page refreshes via localStorage
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('vf_auth') === 'true'
  })

  const handleLogin = () => {
    localStorage.setItem('vf_auth', 'true')
    localStorage.setItem('vf_last_login', new Date().toISOString())
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('vf_auth')
    setIsAuthenticated(false)
  }

  return (
    <div style={{ height: '100%', minHeight: '100vh' }}>
      {isAuthenticated
        ? <Dashboard onLogout={handleLogout} />
        : <Login onLogin={handleLogin} />
      }
    </div>
  )
}
