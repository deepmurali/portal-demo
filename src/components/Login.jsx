/**
 * Login.jsx — Authentication screen for Visionary Financial
 * Mock credentials: client@example.com / password123
 */

import { useState } from 'react'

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
    marginBottom: '40px',
  },

  logoMark: {
    width: '48px',
    height: '48px',
    backgroundColor: '#C47F5A',   // clay — consistent with sidebar
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
  },

  // HTML text for crisp monogram rendering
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
  },

  divider: {
    borderTop: '1px solid #E8E6DF',
    marginBottom: '32px',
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
    marginBottom: '32px',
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

  forgotLink: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#C47F5A',
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'opacity 150ms ease',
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
    transition: 'background-color 150ms ease',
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

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Simulate a short network delay for realism
    await new Promise(resolve => setTimeout(resolve, 600))

    if (email === 'client@example.com' && password === 'password123') {
      onLogin()
    } else {
      setError('Invalid email or password. Please try again.')
      setLoading(false)
    }
  }

  const handleForgotPassword = (e) => {
    e.preventDefault()
    // No-op for demo — would trigger password reset flow
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* ── Logo ── */}
        <div style={styles.logoArea}>
          <div style={styles.logoMark}>
            {/* HTML text monogram for crisp rendering across all displays */}
            <span style={styles.logoMonogram}>VF</span>
          </div>
          <div style={styles.logoText}>Visionary Financial</div>
          <div style={styles.logoSub}>Client Portal</div>
        </div>

        <div style={styles.divider} />

        <h1 style={styles.heading}>Welcome back</h1>
        <p style={styles.subheading}>Sign in to access your policies and documents.</p>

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
              placeholder="you@example.com"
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
              {/* Forgot password — no-op for demo */}
              <button
                type="button"
                style={styles.forgotLink}
                onClick={handleForgotPassword}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                Forgot password?
              </button>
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
            disabled={loading}
            style={{ ...styles.button, ...(loading ? styles.buttonLoading : {}) }}
            onMouseEnter={e => { if (!loading) e.target.style.backgroundColor = '#333330' }}
            onMouseLeave={e => { if (!loading) e.target.style.backgroundColor = '#1A1A18' }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div style={styles.footer}>
          Secure 256-bit SSL connection · Visionary Financial LLC<br />
          Need help? Contact <span style={{ color: '#C47F5A' }}>support@visionaryfinancial.com</span>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  )
}
