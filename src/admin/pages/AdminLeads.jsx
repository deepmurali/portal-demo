import { useMemo, useState } from 'react'
import { AGENTS, LEADS } from '../../data/mockData'

const ACTIVE_AGENTS = AGENTS.filter(agent => !agent.reserved)
const STATUSES = ['All', 'New', 'Contacted', 'Proposal Sent', 'Negotiating', 'Closed Won', 'Closed Lost']

const STATUS_META = {
  New: { color: '#6B6A63', bg: 'rgba(107,106,99,0.1)' },
  Contacted: { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)' },
  'Proposal Sent': { color: '#1A1A18', bg: 'rgba(26,26,24,0.08)' },
  Negotiating: { color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)' },
  'Closed Won': { color: '#2D6A4F', bg: 'rgba(45,106,79,0.15)' },
  'Closed Lost': { color: '#D0342C', bg: 'rgba(208,52,44,0.1)' },
}

const SOURCE_META = {
  Referral: { color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)' },
  Website: { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)' },
  LinkedIn: { color: '#1A1A18', bg: 'rgba(26,26,24,0.08)' },
  Seminar: { color: '#6B6A63', bg: 'rgba(107,106,99,0.1)' },
  'Cold Outreach': { color: '#9B9A93', bg: 'rgba(155,154,147,0.1)' },
}

export default function AdminLeads() {
  const [leads, setLeads] = useState(LEADS.map(lead => ({ ...lead })))
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [agentFilter, setAgentFilter] = useState('All')

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      if (statusFilter !== 'All' && lead.status !== statusFilter) return false
      if (agentFilter !== 'All' && lead.assignedAgentId !== agentFilter) return false
      if (search.trim()) {
        const query = search.toLowerCase()
        return (
          lead.name.toLowerCase().includes(query) ||
          lead.email.toLowerCase().includes(query) ||
          lead.notes.toLowerCase().includes(query)
        )
      }
      return true
    })
  }, [agentFilter, leads, search, statusFilter])

  function reassignLead(id, assignedAgentId) {
    setLeads(prev => prev.map(lead => lead.id === id ? { ...lead, assignedAgentId } : lead))
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Leads</h1>
          <p style={styles.sub}>Firm-wide lead routing with inline reassignment controls.</p>
        </div>
      </div>

      <div style={styles.controls}>
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Search leads, emails, or notes…"
          style={styles.searchInput}
        />
        <select value={agentFilter} onChange={event => setAgentFilter(event.target.value)} style={styles.select}>
          <option value="All">All Agents</option>
          {ACTIVE_AGENTS.map(agent => (
            <option key={agent.id} value={agent.id}>{agent.name}</option>
          ))}
        </select>
      </div>

      <div style={styles.pills}>
        {STATUSES.map(status => {
          const active = statusFilter === status
          return (
            <button
              key={status}
              type="button"
              style={{
                ...styles.pill,
                ...(active ? styles.pillActive : {}),
              }}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          )
        })}
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHead}>
          <div>Lead</div>
          <div>Source</div>
          <div>Status</div>
          <div>Assigned Agent</div>
          <div>Last Contact</div>
          <div>Priority</div>
        </div>
        {filteredLeads.map((lead, index) => {
          const status = STATUS_META[lead.status] || STATUS_META.New
          const source = SOURCE_META[lead.source] || SOURCE_META.Referral
          return (
            <div
              key={lead.id}
              style={{
                ...styles.tableRow,
                borderBottom: index === filteredLeads.length - 1 ? 'none' : '1px solid #F0EDE6',
              }}
            >
              <div>
                <div style={styles.name}>{lead.name}</div>
                <div style={styles.meta}>{lead.email} · {lead.phone}</div>
                <div style={styles.notes}>{lead.notes}</div>
              </div>
              <div>
                <span style={{ ...styles.badge, color: source.color, backgroundColor: source.bg }}>{lead.source}</span>
              </div>
              <div>
                <span style={{ ...styles.badge, color: status.color, backgroundColor: status.bg }}>{lead.status}</span>
              </div>
              <div>
                <select
                  value={lead.assignedAgentId}
                  onChange={event => reassignLead(lead.id, event.target.value)}
                  style={styles.selectInline}
                >
                  {ACTIVE_AGENTS.map(agent => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                  ))}
                </select>
              </div>
              <div style={styles.tableValue}>{lead.lastContact || 'Not contacted'}</div>
              <div style={styles.tableValue}>{lead.priority}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  page: { maxWidth: '1220px', width: '100%' },
  header: { marginBottom: '20px' },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.02em',
    marginBottom: '6px',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
  },
  controls: {
    display: 'flex',
    gap: '10px',
    marginBottom: '12px',
  },
  searchInput: {
    flex: 1,
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FFFFFF',
    padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#1A1A18',
    outline: 'none',
  },
  select: {
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FFFFFF',
    padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#1A1A18',
    outline: 'none',
  },
  pills: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '16px',
  },
  pill: {
    border: '1px solid #E8E6DF',
    borderRadius: '20px',
    backgroundColor: '#FFFFFF',
    color: '#6B6A63',
    padding: '6px 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  pillActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
    color: '#FAF9F6',
  },
  tableCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
    borderRadius: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  },
  tableHead: {
    display: 'grid',
    gridTemplateColumns: '1.8fr 110px 130px 220px 140px 90px',
    gap: '12px',
    padding: '12px 18px',
    backgroundColor: '#FAFAF8',
    borderBottom: '1px solid #F0EDE6',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#9B9A93',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '1.8fr 110px 130px 220px 140px 90px',
    gap: '12px',
    padding: '14px 18px',
    alignItems: 'center',
  },
  name: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '3px',
  },
  meta: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#9B9A93',
    marginBottom: '4px',
  },
  notes: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    lineHeight: '1.45',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '999px',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
  },
  selectInline: {
    width: '100%',
    height: '34px',
    borderRadius: '8px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FAFAF8',
    padding: '0 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#1A1A18',
    outline: 'none',
  },
  tableValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
  },
}
