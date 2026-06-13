import { useState } from 'react'

export default function OwnerSettings() {
  const [sessionTimeout, setSessionTimeout] = useState('30 minutes')
  const [showTooltip, setShowTooltip] = useState(false)

  function handleTwoFactorClick() {
    setShowTooltip(true)
    window.setTimeout(() => setShowTooltip(false), 1600)
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Settings</h1>
        <p style={styles.sub}>Firm security controls, session policy, and platform safeguards.</p>
      </div>

      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <div>
            <div style={styles.cardTitle}>Security</div>
            <div style={styles.cardSub}>Infrastructure posture and access controls for the owner portal.</div>
          </div>
        </div>

        <div style={styles.row}>
          <div>
            <div style={styles.label}>Data Encryption</div>
            <div style={styles.helper}>AES-256 encryption at rest and in transit</div>
          </div>
          <span style={styles.activeBadge}>Active</span>
        </div>

        <div style={styles.row}>
          <div>
            <div style={styles.label}>Last Security Audit</div>
            <div style={styles.helper}>Most recent third-party control review.</div>
          </div>
          <div style={styles.value}>March 14, 2025</div>
        </div>

        <div style={styles.row}>
          <div>
            <div style={styles.label}>Session Timeout</div>
            <div style={styles.helper}>Automatically sign out inactive sessions.</div>
          </div>
          <select
            value={sessionTimeout}
            onChange={event => setSessionTimeout(event.target.value)}
            style={styles.select}
          >
            <option value="15 minutes">15 minutes</option>
            <option value="30 minutes">30 minutes</option>
            <option value="1 hour">1 hour</option>
            <option value="4 hours">4 hours</option>
          </select>
        </div>

        <div style={{ ...styles.row, borderBottom: 'none' }}>
          <div>
            <div style={styles.label}>Two-Factor Authentication</div>
            <div style={styles.helper}>Require a second verification factor for owner login.</div>
          </div>
          <div style={styles.toggleWrap}>
            <button
              type="button"
              onClick={handleTwoFactorClick}
              style={styles.toggle}
              aria-label="Toggle two-factor authentication"
            >
              <span style={styles.toggleKnob} />
            </button>
            {showTooltip && <div style={styles.tooltip}>Coming soon</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    maxWidth: '880px',
    width: '100%',
  },
  header: {
    marginBottom: '24px',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.02em',
    marginBottom: '6px',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#64748B',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '16px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  },
  cardHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: '#FDFCFA',
  },
  cardTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    color: '#0F172A',
  },
  cardSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#94A3B8',
    marginTop: '4px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',
    padding: '18px 24px',
    borderBottom: '1px solid #F1F5F9',
  },
  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '4px',
  },
  helper: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
  },
  value: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#0F172A',
  },
  activeBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#0EA5E9',
    backgroundColor: 'rgba(14,165,233,0.12)',
    borderRadius: '999px',
    padding: '5px 10px',
    flexShrink: 0,
  },
  select: {
    minWidth: '160px',
    height: '38px',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FAFAF8',
    padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    outline: 'none',
  },
  toggleWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  toggle: {
    width: '48px',
    height: '28px',
    borderRadius: '999px',
    border: '1px solid #E0DDD6',
    backgroundColor: '#F1F5F9',
    padding: '2px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  toggleKnob: {
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    backgroundColor: '#FFFFFF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
  },
  tooltip: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    backgroundColor: '#0F172A',
    color: '#F8F9FA',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    padding: '6px 8px',
    borderRadius: '6px',
    whiteSpace: 'nowrap',
    boxShadow: '0 4px 16px rgba(0,0,0,0.16)',
  },
}
