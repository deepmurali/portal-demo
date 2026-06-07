import { useState, useEffect } from 'react'
import { IconSparkle, IconMail, IconCalendar, IconChevronDown } from '../../components/icons'
import { CLIENTS } from '../../data/agents'
import AIEmailPanel from '../AIEmailPanel'

const STATUS_FILTERS = ['All', 'Active', 'Review Due', 'At Risk']

function statusStyle(status) {
  if (status === 'Active') return { color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)', border: 'rgba(45,106,79,0.2)' }
  if (status === 'Review Due') return { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)', border: 'rgba(196,127,90,0.2)' }
  if (status === 'At Risk') return { color: '#D0342C', bg: 'rgba(208,52,44,0.08)', border: 'rgba(208,52,44,0.2)' }
  return { color: '#6B6A63', bg: 'rgba(107,106,99,0.08)', border: 'rgba(107,106,99,0.2)' }
}

function policyStatusStyle(status) {
  if (status === 'Active') return '#2D6A4F'
  if (status === 'Grace Period') return '#D0342C'
  return '#6B6A63'
}

export default function AgentClients() {
  const [filter, setFilter] = useState('All')
  const [expandedId, setExpandedId] = useState(null)
  const [aiPanel, setAiPanel] = useState({ open: false, client: null, mode: 'email' })

  const filtered = filter === 'All'
    ? CLIENTS
    : CLIENTS.filter(c => c.status === filter)

  // Push the scroll container right to make room for the fixed panel —
  // the table stays at its natural width, the panel sits in the freed space.
  useEffect(() => {
    const el = document.getElementById('agent-main-content')
    if (!el) return
    el.style.paddingRight = aiPanel.open ? '380px' : ''
    return () => { el.style.paddingRight = '' }
  }, [aiPanel.open])

  const openAI = (client, mode) => {
    setAiPanel({ open: true, client, mode })
  }

  const closeAI = () => {
    setAiPanel(p => ({ ...p, open: false }))
  }

  return (
    <div className="fade-in">

      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Your Clients</h1>
          <p style={styles.pageSub}>{CLIENTS.length} clients · {CLIENTS.filter(c => c.status === 'Active').length} active</p>
        </div>
      </div>

      {/* ── Filter pills ── */}
      <div style={styles.filterRow}>
        {STATUS_FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              ...styles.filterPill,
              ...(filter === f ? styles.filterPillActive : {}),
            }}
            onMouseEnter={e => { if (filter !== f) e.currentTarget.style.backgroundColor = '#F0EDE6' }}
            onMouseLeave={e => { if (filter !== f) e.currentTarget.style.backgroundColor = '#F5F3EF' }}
          >
            {f}
            {f !== 'All' && (
              <span style={{
                ...styles.filterCount,
                backgroundColor: filter === f ? 'rgba(196,127,90,0.15)' : '#E8E6DF',
                color: filter === f ? '#C47F5A' : '#6B6A63',
              }}>
                {CLIENTS.filter(c => c.status === f).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Client list ── */}
      <div style={styles.clientList}>
        {filtered.map((client, i) => (
          <ClientRow
            key={client.id}
            client={client}
            isExpanded={expandedId === client.id}
            onToggle={() => setExpandedId(expandedId === client.id ? null : client.id)}
            onOpenAI={openAI}
            isLast={i === filtered.length - 1}
          />
        ))}
      </div>

      {/* ── AI panel (fixed, pushed via scroll-container padding) ── */}
      <AIEmailPanel
        open={aiPanel.open}
        onClose={closeAI}
        client={aiPanel.client}
        mode={aiPanel.mode}
      />

    </div>
  )
}

function ClientRow({ client, isExpanded, onToggle, onOpenAI, isLast }) {
  const [hovered, setHovered] = useState(false)
  const st = statusStyle(client.status)

  return (
    <div style={{
      ...styles.rowWrapper,
      borderBottom: isLast && !isExpanded ? 'none' : '1px solid #F0EDE6',
    }}>
      {/* ── Main row ── */}
      <div
        style={{
          ...styles.clientRow,
          backgroundColor: hovered && !isExpanded ? '#FDFCFA' : 'transparent',
          transition: 'background-color 150ms ease',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onToggle}
      >
        {/* Avatar */}
        <div style={{ ...styles.avatar, backgroundColor: client.avatarColor }}>
          {client.initials}
        </div>

        {/* Name + email */}
        <div style={styles.clientInfo}>
          <div style={{ ...styles.clientName, color: hovered ? '#C47F5A' : '#1A1A18', transition: 'color 150ms ease' }}>
            {client.name}
          </div>
          <div style={styles.clientEmail}>{client.email}</div>
        </div>

        {/* Status badge */}
        <div style={{
          ...styles.statusBadge,
          color: st.color,
          backgroundColor: st.bg,
          borderColor: st.border,
        }}>
          {client.status}
        </div>

        {/* Policy count */}
        <div style={styles.metaCell}>
          <div style={styles.metaValue}>{client.policyCount}</div>
          <div style={styles.metaLabel}>{client.policyCount === 1 ? 'Policy' : 'Policies'}</div>
        </div>

        {/* Coverage */}
        <div style={styles.metaCell}>
          <div style={{ ...styles.metaValue, fontFamily: "'DM Mono', monospace" }}>{client.coverage}</div>
          <div style={styles.metaLabel}>Coverage</div>
        </div>

        {/* Last interaction */}
        <div style={styles.metaCell}>
          <div style={{ ...styles.metaValue, fontSize: '12px' }}>{client.lastInteraction}</div>
          <div style={styles.metaLabel}>Last contact</div>
        </div>

        {/* Expand chevron */}
        <div style={{
          ...styles.chevron,
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)',
        }}>
          <IconChevronDown size={16} color="#9B9A93" />
        </div>
      </div>

      {/* ── Expanded section ── */}
      {isExpanded && (
        <div className="expand-in" style={styles.expandedSection}>

          {/* Policy rows */}
          <div style={styles.expandedPolicies}>
            <div style={styles.expandedSectionTitle}>Policies</div>
            {client.policies.map((policy, i) => (
              <div key={policy.id} style={{
                ...styles.policyRow,
                borderBottom: i < client.policies.length - 1 ? '1px solid #F5F3EF' : 'none',
              }}>
                <span style={{
                  ...styles.policyBadge,
                  color: policy.color,
                  backgroundColor: `${policy.color}12`,
                  borderColor: `${policy.color}38`,
                }}>
                  {policy.badge}
                </span>
                <span style={styles.policyName}>{policy.name}</span>
                <span style={styles.policyId}>{policy.id}</span>
                <span style={styles.policyCoverage}>{policy.coverage}</span>
                <span style={styles.policyPremium}>{policy.premium}</span>
                <span style={{
                  ...styles.policyStatus,
                  color: policyStatusStyle(policy.status),
                }}>
                  ● {policy.status}
                </span>
              </div>
            ))}
          </div>

          {/* Quick stats */}
          <div style={styles.quickStats}>
            <div style={styles.quickStat}>
              <div style={styles.quickStatLabel}>Next Review</div>
              <div style={styles.quickStatValue}>{client.nextReview}</div>
            </div>
            <div style={styles.quickStat}>
              <div style={styles.quickStatLabel}>Phone</div>
              <div style={styles.quickStatValue}>{client.phone}</div>
            </div>
          </div>

          {/* AI action buttons */}
          <div style={styles.actionRow}>
            <button
              className="btn-pressable"
              style={styles.aiBtn}
              onClick={() => onOpenAI(client, 'email')}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#B36D48'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#C47F5A'}
            >
              <IconSparkle size={14} color="#FAF9F6" />
              Draft Follow-up Email
            </button>
            <button
              className="btn-pressable"
              style={styles.aiBtnSecondary}
              onClick={() => onOpenAI(client, 'meetingPrep')}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#F0EDE6'; e.currentTarget.style.borderColor = '#C47F5A' }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#FFFFFF'; e.currentTarget.style.borderColor = '#E8E6DF' }}
            >
              <IconCalendar size={14} color="#C47F5A" />
              Meeting Prep
            </button>
            <button
              style={styles.plainBtn}
              onMouseEnter={e => e.currentTarget.style.color = '#1A1A18'}
              onMouseLeave={e => e.currentTarget.style.color = '#6B6A63'}
            >
              <IconMail size={14} color="currentColor" />
              View Documents
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '24px',
  },

  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '32px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.02em',
    lineHeight: '1.15',
    marginBottom: '6px',
  },

  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
  },

  filterRow: {
    display: 'flex',
    gap: '6px',
    marginBottom: '20px',
  },

  filterPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '7px 14px',
    border: '1px solid #E8E6DF',
    borderRadius: '20px',
    backgroundColor: '#F5F3EF',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#6B6A63',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, color 150ms ease, border-color 150ms ease',
  },

  filterPillActive: {
    backgroundColor: '#1A1A18',
    borderColor: '#1A1A18',
    color: '#FAF9F6',
  },

  filterCount: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '18px',
    height: '18px',
    borderRadius: '9px',
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    fontWeight: '700',
    padding: '0 4px',
    transition: 'background-color 150ms ease, color 150ms ease',
  },

  clientList: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  rowWrapper: {},

  clientRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '18px 24px',
    cursor: 'pointer',
  },

  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#FAF9F6',
    flexShrink: 0,
    letterSpacing: '0.02em',
  },

  clientInfo: {
    flex: 1,
    minWidth: 0,
  },

  clientName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '2px',
  },

  clientEmail: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
  },

  statusBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    padding: '4px 10px',
    borderRadius: '20px',
    border: '1px solid',
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },

  metaCell: {
    flexShrink: 0,
    textAlign: 'right',
    minWidth: '80px',
  },

  metaValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#1A1A18',
    lineHeight: '1.2',
  },

  metaLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    color: '#9B9A93',
    marginTop: '2px',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    fontWeight: '500',
  },

  chevron: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },

  expandedSection: {
    borderTop: '1px solid #F0EDE6',
    padding: '20px 24px 24px',
    backgroundColor: '#FDFCFA',
  },

  expandedPolicies: {
    marginBottom: '20px',
  },

  expandedSectionTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '10px',
  },

  policyRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 0',
  },

  policyBadge: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '0.06em',
    border: '1px solid',
    borderRadius: '5px',
    padding: '2px 6px',
    flexShrink: 0,
  },

  policyName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#1A1A18',
    flex: 1,
    minWidth: 0,
  },

  policyId: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#9B9A93',
    flexShrink: 0,
  },

  policyCoverage: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#1A1A18',
    fontWeight: '500',
    flexShrink: 0,
    minWidth: '90px',
    textAlign: 'right',
  },

  policyPremium: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#6B6A63',
    flexShrink: 0,
    minWidth: '70px',
    textAlign: 'right',
  },

  policyStatus: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '500',
    flexShrink: 0,
    minWidth: '90px',
    textAlign: 'right',
  },

  quickStats: {
    display: 'flex',
    gap: '32px',
    marginBottom: '20px',
    paddingTop: '16px',
    borderTop: '1px solid #F0EDE6',
  },

  quickStat: {},

  quickStatLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#6B6A63',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '4px',
  },

  quickStatValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#1A1A18',
  },

  actionRow: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  aiBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    height: '36px',
    padding: '0 16px',
    backgroundColor: '#C47F5A',
    color: '#FAF9F6',
    border: 'none',
    borderRadius: '8px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
    letterSpacing: '0.01em',
  },

  aiBtnSecondary: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    height: '36px',
    padding: '0 16px',
    backgroundColor: '#FFFFFF',
    color: '#C47F5A',
    border: '1px solid #E8E6DF',
    borderRadius: '8px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, border-color 150ms ease',
  },

  plainBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    height: '36px',
    padding: '0 12px',
    backgroundColor: 'transparent',
    color: '#6B6A63',
    border: 'none',
    borderRadius: '8px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'color 150ms ease',
  },
}
