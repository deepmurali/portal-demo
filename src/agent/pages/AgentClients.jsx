/**
 * AgentClients.jsx — Full client list for Marcus Webb (a-001).
 * Search · filter pills · sort · expandable rows · click name → client profile
 */

import { useState, useMemo } from 'react'
import { clientsByAgent, policiesByClient } from '../../data/mockData'

const AGENT_ID   = 'a-001'
const MY_CLIENTS = clientsByAgent(AGENT_ID)

const STATUS_COLORS = {
  Active:       { color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)'  },
  'Review Due': { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)' },
  'At Risk':    { color: '#D0342C', bg: 'rgba(208,52,44,0.1)'  },
}

const POLICY_COLORS = {
  TERM:  { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)' },
  IUL:   { color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)'  },
  WHOLE: { color: '#1A1A18', bg: 'rgba(26,26,24,0.08)'  },
  ANN:   { color: '#6B6A63', bg: 'rgba(107,106,99,0.1)' },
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
  const meta = POLICY_COLORS[badge] || { color: '#6B6A63', bg: 'rgba(107,106,99,0.1)' }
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
              <span style={{ ...s.policyStatus, color: p.status === 'Grace Period' ? '#D0342C' : '#2D6A4F' }}>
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
          borderBottom: expanded || !isLast ? '1px solid #F0EDE6' : 'none',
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
              onMouseEnter={e => { e.currentTarget.style.color = '#C47F5A'; e.currentTarget.style.textDecorationColor = '#C47F5A' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#1A1A18'; e.currentTarget.style.textDecorationColor = 'transparent' }}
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
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#E8E6DF'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0EDE6'}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease', color: '#6B6A63' }}>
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
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9B9A93" strokeWidth="2"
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
              backgroundColor: filter === f ? '#1A1A18' : '#FFFFFF',
              color:           filter === f ? '#FAF9F6' : '#6B6A63',
              borderColor:     filter === f ? '#1A1A18' : '#E8E6DF',
            }}
          >
            {f}
            <span style={{
              ...s.pillCount,
              backgroundColor: filter === f ? 'rgba(255,255,255,0.2)' : '#F0EDE6',
              color:           filter === f ? '#FAF9F6' : '#6B6A63',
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
    fontSize: '28px', fontWeight: '600', color: '#1A1A18',
    letterSpacing: '-0.03em', marginBottom: '6px',
  },
  sub: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#6B6A63' },

  controls: { display: 'flex', gap: '10px', marginBottom: '12px' },

  searchWrap: { position: 'relative', flex: 1 },

  searchInput: {
    width: '100%', height: '38px',
    paddingLeft: '36px', paddingRight: '14px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#1A1A18',
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '8px', outline: 'none', boxSizing: 'border-box',
  },

  sortSelect: {
    height: '38px', padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#1A1A18',
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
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
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden',
  },

  tableHead: {
    display: 'grid',
    gridTemplateColumns: '230px 110px 120px 100px 130px 130px 80px 44px',
    padding: '10px 18px',
    backgroundColor: '#FAFAF8', borderBottom: '1px solid #F0EDE6',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#9B9A93', textTransform: 'uppercase', letterSpacing: '0.05em',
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
    fontSize: '11px', fontWeight: '600', color: '#FAF9F6', flexShrink: 0,
  },

  nameBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#1A1A18',
    background: 'none', border: 'none', cursor: 'pointer', padding: 0,
    textDecoration: 'underline', textDecorationColor: 'transparent',
    transition: 'color 150ms, text-decoration-color 150ms',
    display: 'block',
  },

  clientEmail: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#9B9A93', marginTop: '1px',
  },

  cell: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#1A1A18' },
  mono: { fontFamily: "'DM Mono', monospace", fontSize: '12px' },
  light: { color: '#6B6A63', fontSize: '12px' },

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
    backgroundColor: '#F0EDE6', cursor: 'pointer', transition: 'background-color 150ms',
  },

  expandedRow: {
    backgroundColor: '#FAFAF8',
    borderBottom: '1px solid #F0EDE6',
    padding: '14px 18px',
  },

  policyGrid: { display: 'flex', gap: '12px', flexWrap: 'wrap' },

  policyCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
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
    fontSize: '13px', fontWeight: '500', color: '#1A1A18', marginBottom: '6px',
  },

  policyDetails: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' },

  policyNum:      { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#9B9A93' },
  policyDot:      { color: '#D4D0C8' },
  policyCoverage: { fontFamily: "'DM Mono', monospace", fontSize: '12px', fontWeight: '600', color: '#1A1A18' },
  policyPremium:  { fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#6B6A63' },

  cashValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#2D6A4F', marginTop: '6px', fontWeight: '500',
  },

  empty: {
    padding: '48px', textAlign: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#9B9A93',
  },

  footer: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#9B9A93',
    marginTop: '10px', textAlign: 'right',
  },
}
