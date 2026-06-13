export default function Login({ onLogin, onAgentLogin, onAdminLogin }) {
  const CARDS = [
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      ),
      label: 'Client Portal',
      description: 'Experience the policyholder view — browse policies, documents, and advisor access.',
      btnLabel: 'Enter as Client',
      accent: '#6366F1',
      accentBg: 'rgba(99,102,241,0.08)',
      onEnter: () => onLogin(),
    },
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2"/>
          <path d="M8 21h8M12 17v4"/>
        </svg>
      ),
      label: 'Agent Portal',
      description: 'Explore agent workflows — AI email drafts, meeting prep, client management, and leads.',
      btnLabel: 'Enter as Agent',
      accent: '#6366F1',
      accentBg: 'rgba(99,102,241,0.08)',
      onEnter: () => onAgentLogin('agent'),
    },
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      ),
      label: 'Admin Portal',
      description: 'View system administration — oversight of agents, onboarding, training, and alerts.',
      btnLabel: 'Enter as Admin',
      accent: '#6366F1',
      accentBg: 'rgba(99,102,241,0.08)',
      onEnter: () => onAdminLogin(),
    },
  ]

  return (
    <div style={styles.page}>

      {/* ── Hero ── */}
      <div style={styles.hero}>
        <div style={styles.logoMark}>
          <span style={styles.logoMonogram}>FP</span>
        </div>
        <h1 style={styles.productName}>FinPortal Pro</h1>
        <p style={styles.tagline}>AI-enabled financial services portal — interactive demo</p>
        <div style={styles.demoBadge}>
          <span style={styles.demoDot} />
          Demo Mode — no credentials required
        </div>
      </div>

      {/* ── Cards ── */}
      <div style={styles.cards}>
        {CARDS.map(card => (
          <DemoCard key={card.label} {...card} />
        ))}
      </div>

      {/* ── Footer ── */}
      <div style={styles.footer}>
        FinPortal Pro · Demo Environment · Not for production use
      </div>
    </div>
  )
}

function DemoCard({ icon, label, description, btnLabel, accent, accentBg, onEnter }) {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.cardIcon, backgroundColor: accentBg, color: accent }}>
        {icon}
      </div>
      <div style={styles.cardLabel}>{label}</div>
      <p style={styles.cardDesc}>{description}</p>
      <EnterButton label={btnLabel} accent={accent} onEnter={onEnter} />
    </div>
  )
}

function EnterButton({ label, accent, onEnter }) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <button
      className="btn-pressable"
      onClick={onEnter}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.enterBtn,
        backgroundColor: hovered ? '#4F46E5' : accent,
      }}
    >
      {label}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M12 5l7 7-7 7"/>
      </svg>
    </button>
  )
}

// Need React for useState in EnterButton
import React from 'react'

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F8F9FA',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    gap: '40px',
  },

  hero: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },

  logoMark: {
    width: '60px',
    height: '60px',
    backgroundColor: '#6366F1',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '4px',
    boxShadow: '0 4px 16px rgba(99,102,241,0.30)',
  },

  logoMonogram: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '22px',
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: '0.02em',
    lineHeight: 1,
    userSelect: 'none',
  },

  productName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '36px',
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: '-0.03em',
    margin: 0,
    lineHeight: 1.15,
  },

  tagline: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '16px',
    color: '#64748B',
    margin: 0,
    lineHeight: '1.5',
  },

  demoBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    padding: '6px 14px',
    backgroundColor: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '20px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#6366F1',
    marginTop: '4px',
  },

  demoDot: {
    display: 'inline-block',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#6366F1',
    flexShrink: 0,
  },

  cards: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: '960px',
    width: '100%',
  },

  card: {
    flex: '1 1 260px',
    maxWidth: '300px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '18px',
    padding: '32px 28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)',
  },

  cardIcon: {
    width: '54px',
    height: '54px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  cardLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '18px',
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: '-0.01em',
    marginTop: '2px',
  },

  cardDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#64748B',
    lineHeight: '1.6',
    margin: 0,
    flex: 1,
  },

  enterBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    height: '44px',
    backgroundColor: '#6366F1',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, transform 100ms ease-out',
    letterSpacing: '0.01em',
    marginTop: '6px',
  },

  footer: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#94A3B8',
    textAlign: 'center',
  },
}
