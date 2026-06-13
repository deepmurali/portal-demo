/**
 * AgentClients.jsx — Full client list for Marcus Webb (a-001).
 * Search · filter pills · sort · expandable rows · click name → client profile
 */

import { useState, useMemo } from 'react'
import { clientsByAgent, policiesByClient } from '../../data/mockData'

const AGENT_ID   = 'a-001'
const MY_CLIENTS = clientsByAgent(AGENT_ID)

const STATUS_COLORS = {
  Active:       { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'  },
  'Review Due': { color: '#6366F1', bg: 'rgba(99,102,241,0.1)' },
  'At Risk':    { color: '#D0342C', bg: 'rgba(208,52,44,0.1)'  },
}

const POLICY_COLORS = {
  TERM:  { color: '#6366F1', bg: 'rgba(99,102,241,0.1)' },
  IUL:   { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'  },
  WHOLE: { color: '#0F172A', bg: 'rgba(15,23,42,0.08)'  },
  ANN:   { color: '#64748B', bg: 'rgba(107,106,99,0.1)' },
}

const SORT_OPTIONS = [
  { value: 'name',        label: 'Name (A–Z)'         },
  { value: 'interaction', label: 'Last Interaction'    },
  { value: 'review',      label: 'Next Review'         },
  { value: 'coverage',    label: 'Coverage (High–Low)' },
]

function parseDate(str) {
  if (!str) return 0
  const d = new Date(str)
  return isNaN(d) ? 0 : d.getTime()
}

function parseCoverage(str) {
  return parseInt((str || '0').replace(/[$,M]/g, ''), 10)
}

// ── Policy badge ──────────────────────────────────────────────────────────────

function PolicyBadge({ badge }) {
  const meta = POLICY_COLORS[badge] || { color: '#64748B', bg: 'rgba(107,106,99,0.1)' }
  return (
    <span style={{
      fontFamily: "'DM Mono', monospace",
      fontSize: '10px', fontWeight: '700',
      color: meta.color, backgroundColor: meta.bg,
      borderRadius: '4px', padding: '2px 6px', letterSpacing: '0.04em',
    }}>
      {badge}
    </span>
  )
}

// ── Expanded policy sub-row ───────────────────────────────────────────────────

function ExpandedPolicies({ clientId }) {
  const policies = policiesByClient(clientId)
  return (
    <div style={s.expandedRow}>
      <div style={s.policyGrid}>
        {policies.map(p => (
          <div key={p.id} style={{ ...s.policyCard, borderTop: `3px solid ${p.color}` }}>
            <div style={s.policyTop}>
              <PolicyBadge badge={p.badge} />
              <span style={{ ...s.policyStatus, color: p.status === 'Grace Period' ? '#D0342C' : '#0EA5E9' }}>
                {p.status}
              </span>
            </div>
            <div style={s.policyName}>{p.name}</div>
            <div style={s.policyDetails}>
              <span style={s.policyNum}>{p.id}</span>
              <span style={s.policyDot}>·</span>
              <span style={s.policyCoverage}>{p.coverage}</span>
              <span style={s.policyDot}>·</span>
              <span style={s.policyPremium}>{p.premium}</span>
            </div>
            {p.cashValue != null && (
              <div style={s.cashValue}>Cash value: ${p.cashValue.toLocaleString()}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Client row ────────────────────────────────────────────────────────────────

function ClientRow({ client, expanded, onToggle, onViewProfile, isLast }) {
  const [hovered, setHovered] = useState(false)
  const statusMeta = STATUS_COLORS[client.status] || STATUS_COLORS.Active

  return (
    <>
      <div
        style={{
          ...s.row,
          backgroundColor: expanded ? '#FAFAF8' : hovered ? '#FDFCFA' : 'transparent',
          borderBottom: expanded || !isLast ? '1px solid #F1F5F9' : 'none',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div style={s.nameCell}>
          <div style={{ ...s.avatar, backgroundColor: client.avatarColor }}>
            {client.initials}
          </div>
          <div>
            <button
              onClick={() => onViewProfile(client.id)}
              style={s.nameBtn}
              onMouseEnter={e => { e.currentTarget.style.color = '#6366F1'; e.currentTarget.style.textDecorationColor = '#6366F1' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#0F172A'; e.currentTarget.style.textDecorationColor = 'transparent' }}
            >
              {client.name}
            </button>
            <div style={s.clientEmail}>{client.email}</div>
          </div>
        </div>

        <div style={s.cell}>
          <span style={{ ...s.statusBadge, color: statusMeta.color, backgroundColor: statusMeta.bg }}>
            {client.status}
          </span>
        </div>

        <div style={{ ...s.cell, ...s.mono }}>{client.totalCoverage}</div>
        <div style={{ ...s.cell, ...s.mono }}>{client.monthlyPremium}/mo</div>
        <div style={{ ...s.cell, ...s.light }}>{client.lastInteraction}</div>
        <div style={{ ...s.cell, ...s.light }}>{client.nextReview}</div>
        <div style={{ ...s.cell, ...s.mono, textAlign: 'center' }}>{client.policyCount}</div>

        <div style={s.expandCell}>
          <button
            onClick={() => onToggle(client.id)}
            style={s.expandBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#E2E8F0'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease', color: '#64748B' }}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      </div>

      {expanded && <ExpandedPolicies clientId={client.id} />}
    </>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AgentClients({ onNavigate }) {
  const [search,   setSearch]   = useState('')
  const [filter,   setFilter]   = useState('All')
  const [sortBy,   setSortBy]   = useState('name')
  const [expanded, setExpanded] = useState(new Set())

  function toggleExpand(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const filtered = useMemo(() => {
    let list = [...MY_CLIENTS]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
    }
    if (filter !== 'All') list = list.filter(c => c.status === filter)
    list.sort((a, b) => {
      if (sortBy === 'name')        return a.name.localeCompare(b.name)
      if (sortBy === 'interaction') return parseDate(b.lastInteraction) - parseDate(a.lastInteraction)
      if (sortBy === 'review')      return parseDate(a.nextReview) - parseDate(b.nextReview)
      if (sortBy === 'coverage')    return parseCoverage(b.totalCoverage) - parseCoverage(a.totalCoverage)
      return 0
    })
    return list
  }, [search, filter, sortBy])

  const counts = {
    All: MY_CLIENTS.length,
    Active: MY_CLIENTS.filter(c => c.status === 'Active').length,
    'Review Due': MY_CLIENTS.filter(c => c.status === 'Review Due').length,
    'At Risk': MY_CLIENTS.filter(c => c.status === 'At Risk').length,
  }

  return (
    <div className="fade-in" style={s.page}>

      <div style={s.header}>
        <h1 style={s.title}>Clients</h1>
        <p style={s.sub}>Your book of business — {MY_CLIENTS.length} clients</p>
      </div>

      <div style={s.controls}>
        <div style={s.searchWrap}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={s.searchInput}
          />
        </div>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={s.sortSelect}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div style={s.pills}>
        {['All', 'Active', 'Review Due', 'At Risk'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              ...s.pill,
              backgroundColor: filter === f ? '#0F172A' : '#FFFFFF',
              color:           filter === f ? '#F8F9FA' : '#64748B',
              borderColor:     filter === f ? '#0F172A' : '#E2E8F0',
            }}
          >
            {f}
            <span style={{
              ...s.pillCount,
              backgroundColor: filter === f ? 'rgba(255,255,255,0.2)' : '#F1F5F9',
              color:           filter === f ? '#F8F9FA' : '#64748B',
            }}>
              {counts[f]}
            </span>
          </button>
        ))}
      </div>

      <div style={s.tableCard}>
        <div style={s.tableHead}>
          <div style={s.nameCell}>Client</div>
          <div style={s.cell}>Status</div>
          <div style={s.cell}>Coverage</div>
          <div style={s.cell}>Premium</div>
          <div style={s.cell}>Last Seen</div>
          <div style={s.cell}>Next Review</div>
          <div style={{ ...s.cell, textAlign: 'center' }}>Policies</div>
          <div style={s.expandCell} />
        </div>

        {filtered.length === 0 ? (
          <div style={s.empty}>No clients match your filters.</div>
        ) : (
          filtered.map((c, i) => (
            <ClientRow
              key={c.id}
              client={c}
              expanded={expanded.has(c.id)}
              onToggle={toggleExpand}
              onViewProfile={id => onNavigate('clientProfile', { clientId: id })}
              isLast={i === filtered.length - 1}
            />
          ))
        )}
      </div>

      {filtered.length > 0 && (
        <div style={s.footer}>Showing {filtered.length} of {MY_CLIENTS.length} clients</div>
      )}
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '1100px', width: '100%' },
  header: { marginBottom: '24px' },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px', fontWeight: '600', color: '#0F172A',
    letterSpacing: '-0.03em', marginBottom: '6px',
  },
  sub: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#64748B' },

  controls: { display: 'flex', gap: '10px', marginBottom: '12px' },

  searchWrap: { position: 'relative', flex: 1 },

  searchInput: {
    width: '100%', height: '38px',
    paddingLeft: '36px', paddingRight: '14px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A',
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '8px', outline: 'none', boxSizing: 'border-box',
  },

  sortSelect: {
    height: '38px', padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A',
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '8px', outline: 'none', cursor: 'pointer',
  },

  pills: { display: 'flex', gap: '6px', marginBottom: '16px' },

  pill: {
    display: 'flex', alignItems: 'center', gap: '6px',
    height: '32px', padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500',
    border: '1px solid', borderRadius: '20px', cursor: 'pointer',
    transition: 'background-color 150ms, color 150ms',
  },

  pillCount: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', fontWeight: '600',
    borderRadius: '10px', padding: '1px 6px',
  },

  tableCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden',
  },

  tableHead: {
    display: 'grid',
    gridTemplateColumns: '230px 110px 120px 100px 130px 130px 80px 44px',
    padding: '10px 18px',
    backgroundColor: '#FAFAF8', borderBottom: '1px solid #F1F5F9',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em',
    alignItems: 'center',
  },

  row: {
    display: 'grid',
    gridTemplateColumns: '230px 110px 120px 100px 130px 130px 80px 44px',
    padding: '13px 18px',
    alignItems: 'center', transition: 'background-color 120ms ease',
  },

  nameCell: { display: 'flex', alignItems: 'center', gap: '10px' },

  avatar: {
    width: '34px', height: '34px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0,
  },

  nameBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
    background: 'none', border: 'none', cursor: 'pointer', padding: 0,
    textDecoration: 'underline', textDecorationColor: 'transparent',
    transition: 'color 150ms, text-decoration-color 150ms',
    display: 'block',
  },

  clientEmail: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8', marginTop: '1px',
  },

  cell: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A' },
  mono: { fontFamily: "'DM Mono', monospace", fontSize: '12px' },
  light: { color: '#64748B', fontSize: '12px' },

  statusBadge: {
    display: 'inline-block',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    borderRadius: '20px', padding: '2px 9px',
  },

  expandCell: { display: 'flex', justifyContent: 'center' },

  expandBtn: {
    width: '28px', height: '28px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '6px', border: 'none',
    backgroundColor: '#F1F5F9', cursor: 'pointer', transition: 'background-color 150ms',
  },

  expandedRow: {
    backgroundColor: '#FAFAF8',
    borderBottom: '1px solid #F1F5F9',
    padding: '14px 18px',
  },

  policyGrid: { display: 'flex', gap: '12px', flexWrap: 'wrap' },

  policyCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '10px', padding: '12px 14px',
    minWidth: '190px', flex: '1 1 190px',
  },

  policyTop: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: '8px',
  },

  policyStatus: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
  },

  policyName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A', marginBottom: '6px',
  },

  policyDetails: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' },

  policyNum:      { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8' },
  policyDot:      { color: '#D4D0C8' },
  policyCoverage: { fontFamily: "'DM Mono', monospace", fontSize: '12px', fontWeight: '600', color: '#0F172A' },
  policyPremium:  { fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#64748B' },

  cashValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#0EA5E9', marginTop: '6px', fontWeight: '500',
  },

  empty: {
    padding: '48px', textAlign: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#94A3B8',
  },

  footer: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8',
    marginTop: '10px', textAlign: 'right',
  },
}
