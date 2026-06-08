/**
 * Login.jsx — Authentication screen for Visionary Financial
 * Client credentials: visionaryclient@gmail.com / password123
 * Agent credentials:  visionary.agent1@gmail.com / agent123
 * Admin credentials:  ari@visionaryfinancial.com / admin123
 * Owner credentials:  owner@visionaryfinancial.com  / owner123
 */

import { useState } from 'react'

const CLIENT_LOGIN_EMAIL = 'visionaryclient@gmail.com'
const AGENT_LOGIN_EMAIL = 'visionary.agent1@gmail.com'
const ADMIN_LOGIN_EMAIL = 'ari@visionaryfinancial.com'

const PORTAL_LABELS = {
  client: 'Client Portal',
  agent:  'Agent Portal',
  admin:  'Admin Portal',
  owner:  'Owner Portal',
}

const PLACEHOLDERS = {
  client: CLIENT_LOGIN_EMAIL,
  agent:  AGENT_LOGIN_EMAIL,
  admin:  ADMIN_LOGIN_EMAIL,
  owner:  'owner@visionaryfinancial.com',
}

const HEADINGS = {
  client: 'Welcome back',
  agent:  'Agent sign in',
  admin:  'Admin sign in',
  owner:  'Owner sign in',
}

const SUBHEADINGS = {
  client: 'Sign in to access your policies and documents.',
  agent:  'Sign in to your agent dashboard and manage your book of business.',
  admin:  'Sign in to manage operations, onboarding, and training across the firm.',
  owner:  'Sign in to the owner command center and manage your firm.',
}

export default function Login({ onLogin, onAgentLogin, onAdminLogin, onOwnerLogin }) {
  const [mode, setMode] = useState('client')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const handleModeSwitch = (newMode) => {
    if (newMode === mode) return
    setMode(newMode)
    setEmail('')
    setPassword('')
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    await new Promise(resolve => setTimeout(resolve, 600))

    const normalizedEmail = email.trim().toLowerCase()

    if (mode === 'client') {
      if (normalizedEmail === CLIENT_LOGIN_EMAIL && password === 'password123') {
        onLogin()
      } else {
        setError('Invalid email or password. Please try again.')
        setLoading(false)
      }
    } else if (mode === 'agent') {
      if (normalizedEmail === AGENT_LOGIN_EMAIL && password === 'agent123') {
        onAgentLogin()
      } else {
        setError('Invalid agent credentials. Please try again.')
        setLoading(false)
      }
    } else if (mode === 'admin') {
      if (normalizedEmail === ADMIN_LOGIN_EMAIL && password === 'admin123') {
        onAdminLogin()
      } else {
        setError('Invalid admin credentials. Please try again.')
        setLoading(false)
      }
    } else {
      if (normalizedEmail === 'owner@visionaryfinancial.com' && password === 'owner123') {
        onOwnerLogin()
      } else {
        setError('Invalid owner credentials. Please try again.')
        setLoading(false)
      }
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* ── Logo ── */}
        <div style={styles.logoArea}>
          <div style={styles.logoMark}>
            <span style={styles.logoMonogram}>VF</span>
          </div>
          <div style={styles.logoText}>Visionary Financial</div>
          <div style={styles.logoSub}>{PORTAL_LABELS[mode]}</div>
        </div>

        {/* ── Mode toggle ── */}
        <div style={styles.toggleRow}>
          <button
            type="button"
            onClick={() => handleModeSwitch('client')}
            style={{ ...styles.toggleBtn, ...(mode === 'client' ? styles.toggleBtnActive : {}) }}
          >
            Client
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('agent')}
            style={{ ...styles.toggleBtn, ...(mode === 'agent' ? styles.toggleBtnActive : {}) }}
          >
            Agent
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('admin')}
            style={{ ...styles.toggleBtn, ...(mode === 'admin' ? styles.toggleBtnActive : {}) }}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('owner')}
            style={{ ...styles.toggleBtn, ...(mode === 'owner' ? styles.toggleBtnActive : {}) }}
          >
            Owner
          </button>
        </div>

        <div style={styles.divider} />

        <h1 style={styles.heading}>{HEADINGS[mode]}</h1>
        <p style={styles.subheading}>{SUBHEADINGS[mode]}</p>

        {/* ── Error message ── */}
        {error && (
          <div style={styles.error}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="#C0392B" strokeWidth="1.5"/>
              <path d="M8 4.5V8.5" stroke="#C0392B" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="8" cy="11" r="0.75" fill="#C0392B"/>
            </svg>
            {error}
          </div>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} noValidate>
          <div style={styles.field}>
            <div style={styles.labelRow}>
              <label htmlFor="email" style={styles.label}>Email address</label>
            </div>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={PLACEHOLDERS[mode]}
              value={email}
              onChange={e => setEmail(e.target.value)}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              style={{ ...styles.input, ...(focusedField === 'email' ? styles.inputFocus : {}) }}
              disabled={loading}
            />
          </div>

          <div style={styles.field}>
            <div style={styles.labelRow}>
              <label htmlFor="password" style={styles.label}>Password</label>
            </div>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              style={{ ...styles.input, ...(focusedField === 'password' ? styles.inputFocus : {}) }}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn-pressable"
            disabled={loading}
            style={{ ...styles.button, ...(loading ? styles.buttonLoading : {}) }}
            onMouseEnter={e => { if (!loading) e.target.style.backgroundColor = '#333330' }}
            onMouseLeave={e => { if (!loading) e.target.style.backgroundColor = '#1A1A18' }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '14px' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9B9A93" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '12px', color: '#9B9A93' }}>
              256-bit encrypted · SOC 2 compliant infrastructure
            </span>
          </div>
        </form>

        <div style={styles.footer}>
          Secure 256-bit SSL connection · Visionary Financial LLC<br />
          Need help? Contact <span style={{ color: '#C47F5A' }}>support@visionaryfinancial.com</span>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#FAF9F6',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },

  card: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)',
    padding: '48px 40px',
  },

  logoArea: {
    textAlign: 'center',
    marginBottom: '28px',
  },

  logoMark: {
    width: '48px',
    height: '48px',
    backgroundColor: '#C47F5A',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
  },

  logoMonogram: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px',
    fontWeight: '700',
    color: '#FAF9F6',
    letterSpacing: '0.02em',
    lineHeight: 1,
    userSelect: 'none',
  },

  logoText: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '20px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.01em',
    marginBottom: '4px',
  },

  logoSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    fontWeight: '500',
    transition: 'color 150ms ease',
  },

  toggleRow: {
    display: 'flex',
    gap: '4px',
    backgroundColor: '#F5F3EF',
    borderRadius: '10px',
    padding: '4px',
    marginBottom: '24px',
  },

  toggleBtn: {
    flex: 1,
    height: '34px',
    border: 'none',
    borderRadius: '7px',
    backgroundColor: 'transparent',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#6B6A63',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease',
  },

  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
    color: '#1A1A18',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
  },

  divider: {
    borderTop: '1px solid #E8E6DF',
    marginBottom: '28px',
  },

  heading: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '24px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '8px',
    letterSpacing: '-0.02em',
  },

  subheading: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
    marginBottom: '28px',
    lineHeight: '1.5',
  },

  field: {
    marginBottom: '20px',
  },

  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: '8px',
  },

  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#1A1A18',
    letterSpacing: '0.01em',
  },

  input: {
    width: '100%',
    height: '44px',
    padding: '0 14px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#1A1A18',
    backgroundColor: '#FAF9F6',
    border: '1px solid #E8E6DF',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 150ms ease, box-shadow 150ms ease',
    boxSizing: 'border-box',
  },

  inputFocus: {
    borderColor: '#C47F5A',
    boxShadow: '0 0 0 3px rgba(196, 127, 90, 0.12)',
  },

  error: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 14px',
    backgroundColor: '#FEF2F0',
    border: '1px solid #FCCFC9',
    borderRadius: '8px',
    marginBottom: '20px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#C0392B',
  },

  button: {
    width: '100%',
    height: '46px',
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    border: 'none',
    borderRadius: '8px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, transform 100ms ease-out',
    letterSpacing: '0.01em',
    position: 'relative',
    overflow: 'hidden',
  },

  buttonLoading: {
    background: 'linear-gradient(90deg, #1A1A18 25%, #333330 50%, #1A1A18 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 0.8s ease infinite',
    cursor: 'not-allowed',
  },

  footer: {
    textAlign: 'center',
    marginTop: '28px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    lineHeight: '1.6',
  },
}
