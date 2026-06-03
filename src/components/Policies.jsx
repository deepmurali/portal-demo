/**
 * Policies.jsx — My Policies view.
 * Displays two mock insurance policies as expandable cards.
 */

import { useState } from 'react'
import { IconChevronRight } from './icons'

// ── Mock data ─────────────────────────────────────────────────────────────────

const POLICIES = [
  {
    id: 'TL-2022-0041',
    name: 'Term Life Insurance',
    type: 'Term Life',
    coverage: '$500,000',
    premium: '$142/mo',
    status: 'Active',
    started: 'January 2022',
    renews: 'January 2032',
    beneficiary: 'Michael Chen (Spouse)',
    description:
      'A 10-year term life policy providing $500,000 in death benefit coverage. Premiums are level for the full term and the policy is fully convertible.',
    details: [
      { label: 'Policy Number',  value: 'TL-2022-0041' },
      { label: 'Coverage Amount', value: '$500,000' },
      { label: 'Monthly Premium', value: '$142.00' },
      { label: 'Policy Term',    value: '10 Years' },
      { label: 'Start Date',     value: 'January 15, 2022' },
      { label: 'Renewal Date',   value: 'January 15, 2032' },
      { label: 'Beneficiary',    value: 'Michael Chen (Spouse)' },
      { label: 'Carrier',        value: 'Protective Life Corporation' },
    ],
    accentColor: '#C47F5A',
    tagColor: '#2D6A4F',
  },
  {
    id: 'IUL-2023-0089',
    name: 'Index Universal Life',
    type: 'IUL',
    coverage: '$750,000',
    premium: '$310/mo',
    status: 'Active',
    started: 'March 2023',
    renews: 'Permanent',
    beneficiary: 'Michael Chen (Spouse), Emma Chen (Child)',
    description:
      'A permanent life insurance policy with a flexible death benefit and cash value component indexed to the S&P 500. Offers upside potential with a 0% floor.',
    details: [
      { label: 'Policy Number',  value: 'IUL-2023-0089' },
      { label: 'Coverage Amount', value: '$750,000' },
      { label: 'Monthly Premium', value: '$310.00' },
      { label: 'Policy Type',    value: 'Permanent / Indexed' },
      { label: 'Start Date',     value: 'March 10, 2023' },
      { label: 'Index',          value: 'S&P 500 (0% floor / 10% cap)' },
      { label: 'Beneficiaries',  value: 'Michael Chen, Emma Chen' },
      { label: 'Carrier',        value: 'North American Company' },
    ],
    accentColor: '#2D6A4F',
    tagColor: '#2D6A4F',
  },
]

// ── Component ─────────────────────────────────────────────────────────────────

export default function Policies() {
  const [expanded, setExpanded] = useState(null)

  return (
    <div style={styles.container} className="fade-in">

      {/* ── Header ───────────────────────────── */}
      <div style={styles.pageHeader}>
        <h1 style={styles.pageTitle}>My Policies</h1>
        <p style={styles.pageSub}>
          A summary of your active insurance coverage. Contact your advisor to make changes.
        </p>
      </div>

      {/* ── Policy cards ─────────────────────── */}
      <div style={styles.cardList}>
        {POLICIES.map(policy => (
          <PolicyCard
            key={policy.id}
            policy={policy}
            isExpanded={expanded === policy.id}
            onToggle={() => setExpanded(expanded === policy.id ? null : policy.id)}
          />
        ))}
      </div>

    </div>
  )
}

// ── Policy Card ───────────────────────────────────────────────────────────────

function PolicyCard({ policy, isExpanded, onToggle }) {
  const { name, type, coverage, premium, status, started, renews, description, details, accentColor } = policy

  return (
    <div
      style={{
        ...styles.card,
        borderTop: `3px solid ${accentColor}`,
      }}
      onMouseEnter={e => {
        if (!isExpanded) Object.assign(e.currentTarget.style, {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        })
      }}
      onMouseLeave={e => Object.assign(e.currentTarget.style, {
        transform: 'translateY(0)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      })}
    >
      {/* ── Card top row ── */}
      <div style={styles.cardTop}>
        <div style={styles.cardLeft}>
          {/* Policy type badge */}
          <span style={styles.typeBadge}>{type}</span>

          {/* Name */}
          <h2 style={styles.policyName}>{name}</h2>

          {/* Brief description */}
          <p style={styles.policyDesc}>{description}</p>
        </div>

        {/* Status badge */}
        <div style={styles.cardRight}>
          <span style={styles.statusBadge}>
            <span style={styles.statusDot} />
            {status}
          </span>
        </div>
      </div>

      {/* ── Key metrics row ── */}
      <div style={styles.metricsRow}>
        <Metric label="Coverage" value={coverage} mono />
        <div style={styles.metricDivider} />
        <Metric label="Monthly Premium" value={premium} mono />
        <div style={styles.metricDivider} />
        <Metric label="Started" value={started} />
        <div style={styles.metricDivider} />
        <Metric label="Renews" value={renews} />
      </div>

      {/* ── Expanded details ── */}
      {isExpanded && (
        <div style={styles.expandedSection}>
          <div style={styles.expandedDivider} />
          <h3 style={styles.detailsTitle}>Policy Details</h3>
          <div style={styles.detailsGrid}>
            {details.map(d => (
              <div key={d.label} style={styles.detailItem}>
                <div style={styles.detailLabel}>{d.label}</div>
                <div style={styles.detailValue}>{d.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Action row ── */}
      <div style={styles.cardFooter}>
        <span style={styles.policyId}>Policy #{policy.id}</span>
        <button
          style={{
            ...styles.viewBtn,
            backgroundColor: isExpanded ? '#F5F3EF' : '#FAF9F6',
          }}
          onClick={onToggle}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#EEEAE3'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = isExpanded ? '#F5F3EF' : '#FAF9F6'}
        >
          {isExpanded ? 'Hide Details' : 'View Details'}
          <span style={{
            display: 'inline-flex',
            transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 200ms ease',
            marginLeft: '4px',
          }}>
            <IconChevronRight size={14} color="#1A1A18" />
          </span>
        </button>
      </div>

    </div>
  )
}

function Metric({ label, value, mono }) {
  return (
    <div style={styles.metric}>
      <div style={styles.metricLabel}>{label}</div>
      <div style={{ ...styles.metricValue, fontFamily: mono ? "'DM Mono', monospace" : "'DM Sans', sans-serif" }}>
        {value}
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  container: {
    maxWidth: '900px',
    width: '100%',
  },

  pageHeader: {
    marginBottom: '32px',
  },

  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '32px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.03em',
    marginBottom: '8px',
  },

  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#6B6A63',
    lineHeight: '1.6',
  },

  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
    transition: 'transform 200ms ease, box-shadow 200ms ease',
  },

  cardTop: {
    display: 'flex',
    gap: '24px',
    padding: '28px 28px 20px',
  },

  cardLeft: {
    flex: 1,
    minWidth: 0,
  },

  cardRight: {
    flexShrink: 0,
    paddingTop: '4px',
  },

  typeBadge: {
    display: 'inline-block',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B6A63',
    backgroundColor: '#F5F3EF',
    border: '1px solid #E8E6DF',
    borderRadius: '20px',
    padding: '3px 10px',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    marginBottom: '10px',
  },

  policyName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '22px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.02em',
    marginBottom: '8px',
  },

  policyDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
    lineHeight: '1.65',
    maxWidth: '560px',
  },

  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    color: '#2D6A4F',
    backgroundColor: 'rgba(45, 106, 79, 0.1)',
    border: '1px solid rgba(45, 106, 79, 0.2)',
    borderRadius: '20px',
    padding: '5px 12px',
    letterSpacing: '0.02em',
  },

  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#2D6A4F',
  },

  metricsRow: {
    display: 'flex',
    alignItems: 'stretch',
    borderTop: '1px solid #F0EDE6',
    borderBottom: '1px solid #F0EDE6',
    padding: '0 4px',
  },

  metric: {
    flex: 1,
    padding: '16px 24px',
  },

  metricDivider: {
    width: '1px',
    backgroundColor: '#F0EDE6',
    margin: '12px 0',
  },

  metricLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '500',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '4px',
  },

  metricValue: {
    fontSize: '15px',
    fontWeight: '500',
    color: '#1A1A18',
    letterSpacing: '-0.01em',
  },

  expandedSection: {
    padding: '0 28px 24px',
  },

  expandedDivider: {
    borderTop: '1px solid #F0EDE6',
    margin: '20px 0 20px',
    display: 'none',  // using padding spacing instead
  },

  detailsTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '16px',
    paddingTop: '20px',
    borderTop: '1px solid #F0EDE6',
  },

  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '14px 32px',
  },

  detailItem: {},

  detailLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    marginBottom: '2px',
  },

  detailValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '13px',
    color: '#1A1A18',
    fontWeight: '500',
  },

  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 28px',
    backgroundColor: '#FDFCFA',
    borderTop: '1px solid #F0EDE6',
  },

  policyId: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#6B6A63',
  },

  viewBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#1A1A18',
    backgroundColor: '#FAF9F6',
    border: '1px solid #E8E6DF',
    borderRadius: '7px',
    padding: '7px 14px',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
  },
}
