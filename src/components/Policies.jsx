/**
 * Policies.jsx — My Policies view.
 * Displays two mock insurance policies as expandable cards.
 */

import { useState } from 'react'
import { IconChevronRight } from './icons'
import { policiesByClient } from '../data/mockData'

// Client portal is scoped to Sarah Chen (c-001)
const POLICIES = policiesByClient('c-001')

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
  const [hovered, setHovered] = useState(false)
  const { name, type, coverage, premium, status, started, renews, description, details, accentColor } = policy

  return (
    <div
      style={{
        ...styles.card,
        borderTop: `3px solid ${accentColor}`,
        transform: hovered && !isExpanded ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hovered && !isExpanded
          ? '0 4px 16px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)'
          : '0 1px 3px rgba(0,0,0,0.06)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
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
        <div className="expand-in" style={styles.expandedSection}>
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
          className="btn-pressable"
          style={{
            ...styles.viewBtn,
            backgroundColor: isExpanded ? '#F8F9FA' : '#F8F9FA',
          }}
          onClick={onToggle}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#EEEAE3'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = isExpanded ? '#F8F9FA' : '#F8F9FA'}
        >
          {isExpanded ? 'Hide Details' : 'View Details'}
          <span style={{
            display: 'inline-flex',
            transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 200ms ease',
            marginLeft: '4px',
          }}>
            <IconChevronRight size={14} color="#0F172A" />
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
    color: '#0F172A',
    letterSpacing: '-0.03em',
    marginBottom: '8px',
  },

  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#64748B',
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
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
    transition: 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease',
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
    color: '#64748B',
    backgroundColor: '#F8F9FA',
    border: '1px solid #E2E8F0',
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
    color: '#0F172A',
    letterSpacing: '-0.02em',
    marginBottom: '8px',
  },

  policyDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#64748B',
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
    color: '#0EA5E9',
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
    backgroundColor: '#0EA5E9',
  },

  metricsRow: {
    display: 'flex',
    alignItems: 'stretch',
    borderTop: '1px solid #F1F5F9',
    borderBottom: '1px solid #F1F5F9',
    padding: '0 4px',
  },

  metric: {
    flex: 1,
    padding: '16px 24px',
  },

  metricDivider: {
    width: '1px',
    backgroundColor: '#F1F5F9',
    margin: '12px 0',
  },

  metricLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '500',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '4px',
  },

  metricValue: {
    fontSize: '15px',
    fontWeight: '500',
    color: '#0F172A',
    letterSpacing: '-0.01em',
  },

  expandedSection: {
    padding: '0 28px 24px',
  },

  detailsTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '16px',
    paddingTop: '20px',
    borderTop: '1px solid #F1F5F9',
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
    color: '#64748B',
    marginBottom: '2px',
  },

  detailValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '13px',
    color: '#0F172A',
    fontWeight: '500',
  },

  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 28px',
    backgroundColor: '#FDFCFA',
    borderTop: '1px solid #F1F5F9',
  },

  policyId: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#64748B',
  },

  viewBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#0F172A',
    backgroundColor: '#F8F9FA',
    border: '1px solid #E2E8F0',
    borderRadius: '7px',
    padding: '7px 14px',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, transform 100ms ease-out',
  },
}
