/**
 * OwnerClients.jsx — All Clients page for Sarah Mitchell (Owner)
 *
 * All 10 clients firm-wide · filter by agent/status · search · sort
 * Expandable rows show policy breakdown
 * Click client name → slide-in client drawer with full details
 */

import { useState, useMemo } from 'react'
import { IconX } from '../../components/icons'
import {
  CLIENTS, AGENTS, AGENT_MAP,
  policiesByClient, tasksByClient, documentsByClient,
} from '../../data/mockData'

const STATUS_COLORS = {
  Active:       { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'   },
  'Review Due': { color: '#6366F1', bg: 'rgba(99,102,241,0.1)'  },
  'At Risk':    { color: '#D0342C', bg: 'rgba(208,52,44,0.1)'   },
}

const POLICY_COLORS = {
  TERM:  { color: '#6366F1', bg: 'rgba(99,102,241,0.1)'  },
  IUL:   { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'   },
  WHOLE: { color: '#0F172A', bg: 'rgba(15,23,42,0.08)'   },
  ANN:   { color: '#64748B', bg: 'rgba(107,106,99,0.1)'  },
}

const SORT_OPTIONS = [
  { value: 'name',        label: 'Name (A–Z)'         },
  { value: 'coverage',    label: 'Coverage (High–Low)' },
  { value: 'interaction', label: 'Last Interaction'    },
  { value: 'review',      label: 'Next Review'         },
]

function parseDate(s)    { const d = new Date(s); return isNaN(d) ? 0 : d.getTime() }
function parseCoverage(s){ return parseInt((s || '0').replace(/[$,M]/g, ''), 10) }

// ─────────────────────────────────────────────────────────────────────────────
// Client detail drawer
// ─────────────────────────────────────────────────────────────────────────────

function ClientDrawer({ client, onClose }) {
  const policies  = policiesByClient(client.id)
  const tasks     = tasksByClient(client.id)
  const openTasks = tasks.filter(t => !t.completed)
  const agent     = AGENT_MAP[client.assignedAgentId]
  const statusMeta = STATUS_COLORS[client.status] || STATUS_COLORS.Active

  return (
    <>
      <div style={dr.backdrop} onClick={onClose} />
      <div style={dr.drawer}>

        {/* Header */}
        <div style={dr.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ ...dr.avatar, backgroundColor: client.avatarColor }}>{client.initials}</div>
            <div>
              <div style={dr.name}>{client.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <span style={{ ...dr.statusChip, color: statusMeta.color, backgroundColor: statusMeta.bg }}>
                  {client.status}
                </span>
                <span style={dr.occupation}>{client.occupation}</span>
              </div>
            </div>
          </div>
          <button
            style={dr.closeBtn}
            onClick={onClose}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F8F9FA'}
          ><IconX size={12} color="#64748B" /></button>
        </div>

        <div style={dr.body}>

          {/* Contact */}
          <div style={dr.section}>
            <div style={dr.sectionTitle}>Contact Details</div>
            <div style={dr.infoGrid}>
              <div style={dr.infoRow}><span style={dr.infoLabel}>Email</span><span style={dr.infoVal}>{client.email}</span></div>
              <div style={dr.infoRow}><span style={dr.infoLabel}>Phone</span><span style={dr.infoVal}>{client.phone}</span></div>
              <div style={dr.infoRow}><span style={dr.infoLabel}>DOB</span><span style={dr.infoVal}>{client.dob}</span></div>
              <div style={dr.infoRow}><span style={dr.infoLabel}>Address</span><span style={{ ...dr.infoVal, maxWidth: '220px', textAlign: 'right' }}>{client.address}</span></div>
              <div style={dr.infoRow}><span style={dr.infoLabel}>Client since</span><span style={dr.infoVal}>{client.joinDate}</span></div>
              <div style={dr.infoRow}><span style={dr.infoLabel}>Agent</span>
                <span style={{ ...dr.infoVal, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {agent && <span style={{ ...dr.agentDot, backgroundColor: agent.avatarColor }} />}
                  {agent?.name ?? '—'}
                </span>
              </div>
              <div style={dr.infoRow}><span style={dr.infoLabel}>Next Review</span><span style={dr.infoVal}>{client.nextReview}</span></div>
            </div>
          </div>

          {/* Policy summary */}
          <div style={dr.section}>
            <div style={dr.sectionTitle}>Policies ({policies.length})</div>
            <div style={dr.policySummary}>
              <div style={dr.policyStat}>
                <div style={dr.policyStatVal}>{client.totalCoverage}</div>
                <div style={dr.policyStatLabel}>Total Coverage</div>
              </div>
              <div style={dr.policyStatDiv} />
              <div style={dr.policyStat}>
                <div style={dr.policyStatVal}>{client.monthlyPremium}</div>
                <div style={dr.policyStatLabel}>Monthly Premium</div>
              </div>
            </div>
            {policies.map((p, i) => (
              <div key={p.id} style={{ ...dr.policyRow, borderBottom: i < policies.length - 1 ? '1px solid #F8F9FA' : 'none' }}>
                <span style={{ ...dr.policyBadge, color: POLICY_COLORS[p.badge]?.color || '#64748B', backgroundColor: POLICY_COLORS[p.badge]?.bg || '#F8F9FA' }}>
                  {p.badge}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={dr.policyName}>{p.name}</div>
                  <div style={dr.policySub}>{p.carrier} · {p.id}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={dr.policyCoverage}>{p.coverage}</div>
                  <div style={dr.policyPremium}>{p.premium}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Notes */}
          {client.notes && (
            <div style={dr.section}>
              <div style={dr.sectionTitle}>Agent Notes</div>
              <div style={dr.notesBox}>{client.notes}</div>
            </div>
          )}

          {/* Open tasks */}
          {openTasks.length > 0 && (
            <div style={dr.section}>
              <div style={dr.sectionTitle}>Open Tasks ({openTasks.length})</div>
              {openTasks.map((t, i) => (
                <div key={t.id} style={{ ...dr.taskRow, borderBottom: i < openTasks.length - 1 ? '1px solid #F8F9FA' : 'none' }}>
                  <div style={{ ...dr.taskDot, backgroundColor: t.priority === 'Urgent' ? '#D0342C' : '#6366F1' }} />
                  <div style={{ flex: 1 }}>
                    <div style={dr.taskDesc}>{t.description}</div>
                    <div style={dr.taskDue}>Due {t.dueDate} · {t.priority}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

const dr = {
  backdrop: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.25)', zIndex: 200, backdropFilter: 'blur(2px)' },
  drawer:   { position: 'fixed', top: 0, right: 0, bottom: 0, width: '440px', backgroundColor: '#FFFFFF', zIndex: 201, boxShadow: '-4px 0 32px rgba(15,23,42,0.12)', display: 'flex', flexDirection: 'column', overflowY: 'auto' },
  header:   { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '24px 24px 20px', borderBottom: '1px solid #F1F5F9', position: 'sticky', top: 0, backgroundColor: '#FFFFFF', zIndex: 10 },
  avatar:   { width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', color: '#F8F9FA' },
  name:     { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '18px', fontWeight: '600', color: '#0F172A', letterSpacing: '-0.01em' },
  statusChip: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700', borderRadius: '20px', padding: '2px 7px' },
  occupation: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8' },
  closeBtn: { width: '30px', height: '30px', borderRadius: '6px', border: 'none', backgroundColor: '#F8F9FA', cursor: 'pointer', fontSize: '13px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 150ms ease', flexShrink: 0 },
  body:     { padding: '20px 24px 40px', flex: 1 },
  section:  { marginBottom: '22px' },
  sectionTitle: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' },
  infoGrid: { display: 'flex', flexDirection: 'column', gap: '8px' },
  infoRow:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' },
  infoLabel:{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8', flexShrink: 0 },
  infoVal:  { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', fontWeight: '500', textAlign: 'right' },
  agentDot: { width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' },
  policySummary: { display: 'flex', backgroundColor: '#FAFAF8', borderRadius: '10px', padding: '12px 0', marginBottom: '12px' },
  policyStat: { flex: 1, textAlign: 'center' },
  policyStatVal: { fontFamily: "'DM Mono', monospace", fontSize: '16px', fontWeight: '600', color: '#0F172A', marginBottom: '3px' },
  policyStatLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' },
  policyStatDiv: { width: '1px', backgroundColor: '#E2E8F0' },
  policyRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 0' },
  policyBadge: { fontFamily: "'DM Mono', monospace", fontSize: '10px', fontWeight: '700', borderRadius: '4px', padding: '2px 6px', letterSpacing: '0.04em', flexShrink: 0 },
  policyName: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', color: '#0F172A' },
  policySub:  { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8', marginTop: '1px' },
  policyCoverage: { fontFamily: "'DM Mono', monospace", fontSize: '12px', fontWeight: '600', color: '#0F172A' },
  policyPremium:  { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8' },
  notesBox: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#64748B', lineHeight: '1.6', backgroundColor: '#FAFAF8', borderRadius: '8px', padding: '12px', fontStyle: 'italic' },
  taskRow:  { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '8px 0' },
  taskDot:  { width: '6px', height: '6px', borderRadius: '50%', marginTop: '5px', flexShrink: 0 },
  taskDesc: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', lineHeight: '1.4' },
  taskDue:  { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8', marginTop: '2px' },
}

// ─────────────────────────────────────────────────────────────────────────────
// Expanded policy row
// ─────────────────────────────────────────────────────────────────────────────

function ExpandedPolicies({ clientId }) {
  const policies = policiesByClient(clientId)
  return (
    <div style={s.expandedRow}>
      <div style={s.policyGrid}>
        {policies.map(p => (
          <div key={p.id} style={{ ...s.policyCard, borderTop: `3px solid ${p.color}` }}>
            <div style={s.policyTop}>
              <span style={{ ...s.policyBadge, color: POLICY_COLORS[p.badge]?.color || '#64748B', backgroundColor: POLICY_COLORS[p.badge]?.bg || '#F8F9FA' }}>
                {p.badge}
              </span>
              <span style={{ color: p.status === 'Grace Period' ? '#D0342C' : '#0EA5E9', fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600' }}>
                {p.status}
              </span>
            </div>
            <div style={s.policyName}>{p.name}</div>
            <div style={s.policyMeta}>
              <span style={s.policyNum}>{p.id}</span>
              <span style={{ color: '#D4D0C8' }}>·</span>
              <span style={s.polCoverage}>{p.coverage}</span>
              <span style={{ color: '#D4D0C8' }}>·</span>
              <span style={s.polPremium}>{p.premium}</span>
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

// ─────────────────────────────────────────────────────────────────────────────
// Client row
// ─────────────────────────────────────────────────────────────────────────────

function ClientRow({ client, expanded, onToggle, onViewDrawer, isLast }) {
  const [hovered, setHovered]   = useState(false)
  const statusMeta = STATUS_COLORS[client.status] || STATUS_COLORS.Active
  const agent      = AGENT_MAP[client.assignedAgentId]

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
        {/* Name + avatar */}
        <div style={s.nameCell}>
          <div style={{ ...s.avatar, backgroundColor: client.avatarColor }}>{client.initials}</div>
          <div>
            <button
              onClick={() => onViewDrawer(client)}
              style={s.nameBtn}
              onMouseEnter={e => { e.currentTarget.style.color = '#6366F1'; e.currentTarget.style.textDecorationColor = '#6366F1' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#0F172A'; e.currentTarget.style.textDecorationColor = 'transparent' }}
            >
              {client.name}
            </button>
            <div style={s.clientSub}>{client.occupation}</div>
          </div>
        </div>

        {/* Agent */}
        <div style={s.cell}>
          {agent ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: agent.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '8px', fontWeight: '700', color: '#F8F9FA', flexShrink: 0 }}>
                {agent.initials}
              </div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A' }}>
                {agent.name.split(' ')[0]}
              </span>
            </div>
          ) : '—'}
        </div>

        {/* Status */}
        <div style={s.cell}>
          <span style={{ ...s.statusBadge, color: statusMeta.color, backgroundColor: statusMeta.bg }}>
            {client.status}
          </span>
        </div>

        <div style={{ ...s.cell, fontFamily: "'DM Mono', monospace", fontSize: '12px' }}>{client.totalCoverage}</div>
        <div style={{ ...s.cell, fontFamily: "'DM Mono', monospace", fontSize: '12px' }}>{client.monthlyPremium}/mo</div>
        <div style={{ ...s.cell, fontSize: '12px', color: '#64748B' }}>{client.lastInteraction}</div>
        <div style={{ ...s.cell, fontSize: '12px', color: '#64748B' }}>{client.nextReview}</div>
        <div style={{ ...s.cell, fontFamily: "'DM Mono', monospace", fontSize: '12px', textAlign: 'center' }}>{client.policyCount}</div>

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

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function OwnerClients() {
  const [search,   setSearch]   = useState('')
  const [agentFilter, setAgentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy,   setSortBy]   = useState('name')
  const [expanded, setExpanded] = useState(new Set())
  const [drawerClient, setDrawerClient] = useState(null)

  function toggleExpand(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const filtered = useMemo(() => {
    let list = [...CLIENTS]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.occupation.toLowerCase().includes(q))
    }
    if (agentFilter !== 'all') list = list.filter(c => c.assignedAgentId === agentFilter)
    if (statusFilter !== 'All') list = list.filter(c => c.status === statusFilter)
    list.sort((a, b) => {
      if (sortBy === 'name')        return a.name.localeCompare(b.name)
      if (sortBy === 'coverage')    return parseCoverage(b.totalCoverage) - parseCoverage(a.totalCoverage)
      if (sortBy === 'interaction') return parseDate(b.lastInteraction) - parseDate(a.lastInteraction)
      if (sortBy === 'review')      return parseDate(a.nextReview) - parseDate(b.nextReview)
      return 0
    })
    return list
  }, [search, agentFilter, statusFilter, sortBy])

  const statusCounts = {
    All: CLIENTS.length,
    Active: CLIENTS.filter(c => c.status === 'Active').length,
    'Review Due': CLIENTS.filter(c => c.status === 'Review Due').length,
    'At Risk': CLIENTS.filter(c => c.status === 'At Risk').length,
  }

  return (
    <div style={s.page}>

      {/* Header */}
      <div style={s.header}>
        <h1 style={s.title}>All Clients</h1>
        <p style={s.sub}>{CLIENTS.length} clients across {AGENTS.length} agents</p>
      </div>

      {/* Controls */}
      <div style={s.controls}>
        <div style={s.searchWrap}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Search by name, email, or occupation…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={s.searchInput}
          />
        </div>

        {/* Agent filter */}
        <select
          value={agentFilter}
          onChange={e => setAgentFilter(e.target.value)}
          style={s.select}
        >
          <option value="all">All Agents</option>
          {AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>

        {/* Sort */}
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={s.select}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Status pills */}
      <div style={s.pills}>
        {['All', 'Active', 'Review Due', 'At Risk'].map(f => (
          <button
            key={f}
            onClick={() => setStatusFilter(f)}
            style={{
              ...s.pill,
              backgroundColor: statusFilter === f ? '#0F172A' : '#FFFFFF',
              color:           statusFilter === f ? '#F8F9FA' : '#64748B',
              borderColor:     statusFilter === f ? '#0F172A' : '#E2E8F0',
            }}
            onMouseEnter={e => { if (statusFilter !== f) e.currentTarget.style.backgroundColor = '#F8F9FA' }}
            onMouseLeave={e => { if (statusFilter !== f) e.currentTarget.style.backgroundColor = '#FFFFFF' }}
          >
            {f}
            <span style={{
              ...s.pillCount,
              backgroundColor: statusFilter === f ? 'rgba(255,255,255,0.2)' : '#F1F5F9',
              color:           statusFilter === f ? '#F8F9FA' : '#64748B',
            }}>
              {statusCounts[f]}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={s.tableCard}>
        <div style={s.tableHead}>
          <div style={s.nameCell}>Client</div>
          <div style={s.cell}>Agent</div>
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
              onViewDrawer={setDrawerClient}
              isLast={i === filtered.length - 1}
            />
          ))
        )}
      </div>

      {filtered.length > 0 && (
        <div style={s.footer}>Showing {filtered.length} of {CLIENTS.length} clients</div>
      )}

      {drawerClient && (
        <ClientDrawer client={drawerClient} onClose={() => setDrawerClient(null)} />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = {
  page:   { maxWidth: '1160px', width: '100%' },
  header: { marginBottom: '24px' },
  title:  { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '26px', fontWeight: '600', color: '#0F172A', letterSpacing: '-0.02em', marginBottom: '6px' },
  sub:    { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#64748B' },

  controls: { display: 'flex', gap: '10px', marginBottom: '12px' },
  searchWrap: { position: 'relative', flex: 1 },
  searchInput: {
    width: '100%', height: '38px', paddingLeft: '36px', paddingRight: '14px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A',
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', boxSizing: 'border-box',
  },
  select: {
    height: '38px', padding: '0 12px', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A',
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', cursor: 'pointer',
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
    fontFamily: "'DM Mono', monospace", fontSize: '11px', fontWeight: '600',
    borderRadius: '10px', padding: '1px 6px',
  },

  tableCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden',
  },
  tableHead: {
    display: 'grid',
    gridTemplateColumns: '210px 120px 110px 120px 100px 120px 120px 80px 44px',
    padding: '10px 18px',
    backgroundColor: '#FAFAF8', borderBottom: '1px solid #F1F5F9',
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600',
    color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', alignItems: 'center',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '210px 120px 110px 120px 100px 120px 120px 80px 44px',
    padding: '13px 18px', alignItems: 'center', transition: 'background-color 120ms ease',
  },
  nameCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '34px', height: '34px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0,
  },
  nameBtn: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A',
    background: 'none', border: 'none', cursor: 'pointer', padding: 0,
    textDecoration: 'underline', textDecorationColor: 'transparent',
    transition: 'color 150ms, text-decoration-color 150ms', display: 'block',
  },
  clientSub: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8', marginTop: '1px' },
  cell: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A' },
  statusBadge: {
    display: 'inline-block', fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600', borderRadius: '20px', padding: '2px 9px',
  },
  expandCell: { display: 'flex', justifyContent: 'center' },
  expandBtn: {
    width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '6px', border: 'none', backgroundColor: '#F1F5F9', cursor: 'pointer', transition: 'background-color 150ms',
  },
  expandedRow: {
    backgroundColor: '#FAFAF8', borderBottom: '1px solid #F1F5F9', padding: '14px 18px',
  },
  policyGrid: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  policyCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '12px 14px',
    minWidth: '190px', flex: '1 1 190px',
  },
  policyTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' },
  policyBadge: { fontFamily: "'DM Mono', monospace", fontSize: '10px', fontWeight: '700', borderRadius: '4px', padding: '2px 6px', letterSpacing: '0.04em' },
  policyName: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A', marginBottom: '6px' },
  policyMeta: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' },
  policyNum:  { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8' },
  polCoverage:{ fontFamily: "'DM Mono', monospace", fontSize: '12px', fontWeight: '600', color: '#0F172A' },
  polPremium: { fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#64748B' },
  cashValue:  { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#0EA5E9', marginTop: '6px', fontWeight: '500' },
  empty:  { padding: '48px', textAlign: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#94A3B8' },
  footer: { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8', marginTop: '10px', textAlign: 'right' },
}
