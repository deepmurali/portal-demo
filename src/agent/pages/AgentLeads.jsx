/**
 * AgentLeads.jsx — Lead pipeline for Marcus Webb (a-001).
 * List view (sortable table) · Kanban view (drag-drop) · Lead detail drawer
 */

import { useState, useMemo } from 'react'
import { IconAlertTriangle, IconX } from '../../components/icons'
import { leadsByAgent, AGENT_MAP, tasksByClient } from '../../data/mockData'

const AGENT_ID  = 'a-001'
const INIT_LEADS = leadsByAgent(AGENT_ID)

const TODAY = new Date('2026-06-07')

const STAGES = ['New', 'Contacted', 'Proposal Sent', 'Negotiating', 'Closed Won', 'Closed Lost']
const PIPELINE_STAGES = ['New', 'Contacted', 'Proposal Sent', 'Negotiating']

const STAGE_META = {
  'New':           { color: '#64748B', bg: 'rgba(107,106,99,0.1)',  colBg: '#F8F9FA' },
  'Contacted':     { color: '#6366F1', bg: 'rgba(99,102,241,0.1)',  colBg: '#FEF8F3' },
  'Proposal Sent': { color: '#0F172A', bg: 'rgba(15,23,42,0.08)',   colBg: '#F8F9FA' },
  'Negotiating':   { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)',   colBg: '#F0FAF4' },
  'Closed Won':    { color: '#0EA5E9', bg: 'rgba(14,165,233,0.15)',  colBg: '#EAF7EE' },
  'Closed Lost':   { color: '#D0342C', bg: 'rgba(208,52,44,0.1)',   colBg: '#FEF0EF' },
}

const SOURCE_META = {
  'Referral':      { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'   },
  'Website':       { color: '#6366F1', bg: 'rgba(99,102,241,0.1)'  },
  'LinkedIn':      { color: '#0F172A', bg: 'rgba(15,23,42,0.08)'   },
  'Seminar':       { color: '#64748B', bg: 'rgba(107,106,99,0.1)'  },
  'Cold Outreach': { color: '#94A3B8', bg: 'rgba(155,154,147,0.08)'},
}

function daysSince(dateStr) {
  if (!dateStr) return 0
  const d = new Date(dateStr)
  return Math.floor((TODAY - d) / (1000 * 60 * 60 * 24))
}

function isStale(lead) {
  const days = lead.lastContact ? daysSince(lead.lastContact) : daysSince(lead.createdDate)
  return lead.lastContact ? days >= 7 : days >= 2
}

// ── Lead detail drawer ────────────────────────────────────────────────────────

function LeadDetailDrawer({ lead, onClose, onUpdateStatus, onUpdateNotes }) {
  const [note, setNote]   = useState('')
  const [notes, setNotes] = useState([
    { id: 'n0', content: lead.notes, ts: lead.createdDate + ' · 9:00 AM' }
  ])

  function addNote() {
    if (!note.trim()) return
    setNotes(prev => [{ id: 'n' + Date.now(), content: note.trim(), ts: 'Jun 7, 2026 · ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) }, ...prev])
    setNote('')
  }

  const linkedTasks = tasksByClient(lead.id) // usually empty for leads, shown for completeness
  const stageMeta   = STAGE_META[lead.status] || STAGE_META.New
  const stale       = isStale(lead)

  return (
    <div style={d.overlay} onClick={onClose}>
      <div style={d.drawer} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={d.head}>
          <div>
            <div style={d.leadName}>{lead.name}</div>
            <div style={d.leadContact}>{lead.email} · {lead.phone}</div>
          </div>
          <button onClick={onClose} style={d.closeBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F8F9FA'}
          ><IconX size={12} color="#64748B" /></button>
        </div>

        {/* Stage + meta */}
        <div style={d.section}>
          <div style={d.row}>
            <span style={d.fieldLabel}>Stage</span>
            <select
              value={lead.status}
              onChange={e => onUpdateStatus(lead.id, e.target.value)}
              style={{ ...d.stageSelect, color: stageMeta.color, backgroundColor: stageMeta.bg }}
            >
              {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={d.row}>
            <span style={d.fieldLabel}>Source</span>
            <span style={{ ...d.sourceBadge, color: SOURCE_META[lead.source]?.color || '#64748B', backgroundColor: SOURCE_META[lead.source]?.bg || '#F1F5F9' }}>{lead.source}</span>
          </div>
          <div style={d.row}>
            <span style={d.fieldLabel}>Added</span>
            <span style={d.fieldValue}>{lead.createdDate}</span>
          </div>
          <div style={d.row}>
            <span style={d.fieldLabel}>Last contact</span>
            <span style={{ ...d.fieldValue, color: stale ? '#D0342C' : '#0F172A' }}>
              {lead.lastContact || 'Never'}
              {stale && <span style={{ marginLeft: '6px', verticalAlign: 'middle' }}><IconAlertTriangle size={12} color="#D0342C" /></span>}
            </span>
          </div>
          <div style={d.row}>
            <span style={d.fieldLabel}>Days in pipeline</span>
            <span style={d.fieldValue}>{daysSince(lead.createdDate)} days</span>
          </div>
        </div>

        {/* Stage history */}
        <div style={d.sectionHead}>Stage History</div>
        <div style={d.section}>
          {[
            { stage: 'New', date: lead.createdDate, done: true },
            { stage: 'Contacted', date: lead.lastContact, done: !!lead.lastContact },
            { stage: lead.status, date: 'Jun 7, 2026', done: !['New','Contacted'].includes(lead.status) },
          ].filter((e, i, arr) => arr.findIndex(x => x.stage === e.stage) === i).map((e, i) => (
            <div key={i} style={d.historyRow}>
              <div style={{ ...d.historyDot, backgroundColor: e.done ? '#0EA5E9' : '#E2E8F0' }} />
              <div style={d.historyLabel}>{e.stage}</div>
              <div style={d.historyDate}>{e.done ? e.date || '—' : 'Pending'}</div>
            </div>
          ))}
        </div>

        {/* Notes */}
        <div style={d.sectionHead}>Notes</div>
        <div style={d.section}>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Add a note…"
            style={d.textarea}
            rows={2}
          />
          <button onClick={addNote} style={d.addNoteBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
          >Add Note</button>

          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notes.map(n => (
              <div key={n.id} style={d.noteCard}>
                <div style={d.noteTs}>{n.ts}</div>
                <div style={d.noteText}>{n.content}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const d = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 300,
    backgroundColor: 'rgba(15,23,42,0.3)',
    backdropFilter: 'blur(2px)',
  },
  drawer: {
    position: 'absolute', top: 0, right: 0, bottom: 0,
    width: '380px', backgroundColor: '#FFFFFF',
    borderLeft: '1px solid #E2E8F0',
    boxShadow: '-8px 0 32px rgba(0,0,0,0.12)',
    overflowY: 'auto', display: 'flex', flexDirection: 'column',
  },
  head: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '20px', borderBottom: '1px solid #F1F5F9',
  },
  leadName: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '18px', fontWeight: '600', color: '#0F172A', marginBottom: '3px',
  },
  leadContact: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#64748B',
  },
  closeBtn: {
    width: '28px', height: '28px', border: 'none',
    backgroundColor: '#F8F9FA', borderRadius: '6px',
    cursor: 'pointer', fontSize: '12px', color: '#64748B',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, transition: 'background-color 150ms',
  },
  section: { padding: '14px 20px', borderBottom: '1px solid #F8F9FA' },
  sectionHead: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '700', color: '#94A3B8',
    textTransform: 'uppercase', letterSpacing: '0.06em',
    padding: '12px 20px 4px',
  },
  row: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '6px 0', gap: '12px',
  },
  fieldLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#94A3B8', flexShrink: 0,
  },
  fieldValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#0F172A',
  },
  stageSelect: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600',
    border: 'none', borderRadius: '6px', padding: '4px 8px',
    cursor: 'pointer', outline: 'none',
  },
  sourceBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    borderRadius: '4px', padding: '2px 7px',
  },
  historyRow: {
    display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 0',
  },
  historyDot: {
    width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
  },
  historyLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#0F172A', flex: 1,
  },
  historyDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8',
  },
  textarea: {
    width: '100%', fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#0F172A', lineHeight: '1.5',
    border: '1px solid #E2E8F0', borderRadius: '6px',
    padding: '8px 10px', outline: 'none', resize: 'vertical',
    boxSizing: 'border-box', backgroundColor: '#FAFAF8',
    display: 'block', marginBottom: '8px',
  },
  addNoteBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500',
    color: '#F8F9FA', backgroundColor: '#0F172A',
    border: 'none', borderRadius: '6px',
    padding: '6px 14px', cursor: 'pointer',
    transition: 'background-color 150ms',
  },
  noteCard: {
    backgroundColor: '#FAFAF8', border: '1px solid #F1F5F9',
    borderRadius: '6px', padding: '8px 10px',
  },
  noteTs: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px', color: '#94A3B8', marginBottom: '4px',
  },
  noteText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12.5px', color: '#0F172A', lineHeight: '1.5',
  },
}

// ── List view ─────────────────────────────────────────────────────────────────

const SORT_COLS = [
  { key: 'name',    label: 'Name'       },
  { key: 'source',  label: 'Source'     },
  { key: 'status',  label: 'Stage'      },
  { key: 'contact', label: 'Last Contact'},
  { key: 'days',    label: 'Days In'    },
]

function ListView({ leads, onSelect, onUpdateStatus }) {
  const [sortKey, setSortKey]   = useState('days')
  const [sortAsc, setSortAsc]   = useState(false)
  const [hoveredId, setHoveredId] = useState(null)

  function handleSort(key) {
    if (sortKey === key) setSortAsc(a => !a)
    else { setSortKey(key); setSortAsc(true) }
  }

  const sorted = useMemo(() => {
    return [...leads].sort((a, b) => {
      let va, vb
      if (sortKey === 'name')    { va = a.name;    vb = b.name }
      if (sortKey === 'source')  { va = a.source;  vb = b.source }
      if (sortKey === 'status')  { va = STAGES.indexOf(a.status); vb = STAGES.indexOf(b.status); return sortAsc ? va - vb : vb - va }
      if (sortKey === 'contact') { va = a.lastContact || ''; vb = b.lastContact || '' }
      if (sortKey === 'days')    { va = daysSince(a.createdDate); vb = daysSince(b.createdDate); return sortAsc ? va - vb : vb - va }
      if (va === undefined) return 0
      return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va)
    })
  }, [leads, sortKey, sortAsc])

  return (
    <div style={lv.tableCard}>
      {/* Header */}
      <div style={lv.head}>
        {SORT_COLS.map(col => (
          <div
            key={col.key}
            style={lv.headCell}
            onClick={() => handleSort(col.key)}
          >
            {col.label}
            {sortKey === col.key && (
              <span style={{ marginLeft: '4px', opacity: 0.6 }}>{sortAsc ? '↑' : '↓'}</span>
            )}
          </div>
        ))}
        <div style={lv.headCell}>Notes</div>
      </div>

      {/* Rows */}
      {sorted.map(lead => {
        const sm     = STAGE_META[lead.status] || STAGE_META.New
        const srcm   = SOURCE_META[lead.source] || SOURCE_META['Cold Outreach']
        const stale  = isStale(lead)
        const days   = daysSince(lead.createdDate)

        return (
          <div
            key={lead.id}
            style={{ ...lv.row, backgroundColor: hoveredId === lead.id ? '#FDFCFA' : 'transparent' }}
            onMouseEnter={() => setHoveredId(lead.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Name */}
            <div style={lv.nameCell}>
              <button onClick={() => onSelect(lead)} style={lv.nameBtn}
                onMouseEnter={e => { e.currentTarget.style.color = '#6366F1' }}
                onMouseLeave={e => { e.currentTarget.style.color = '#0F172A' }}
              >
                {lead.name}
              </button>
              <div style={lv.contactSub}>{lead.email}</div>
            </div>

            {/* Source */}
            <div style={lv.cell}>
              <span style={{ ...lv.badge, color: srcm.color, backgroundColor: srcm.bg }}>{lead.source}</span>
            </div>

            {/* Stage */}
            <div style={lv.cell}>
              <span style={{ ...lv.badge, color: sm.color, backgroundColor: sm.bg }}>{lead.status}</span>
            </div>

            {/* Last contact */}
            <div style={{ ...lv.cell, ...lv.mono, color: stale ? '#D0342C' : '#64748B' }}>
              {lead.lastContact || '—'}
              {stale && !lead.lastContact && <span style={lv.stalePip}><IconAlertTriangle size={12} color="#D0342C" /></span>}
            </div>

            {/* Days in pipeline */}
            <div style={{ ...lv.cell, ...lv.mono }}>{days}d</div>

            {/* Notes (inline, truncated) */}
            <div style={lv.notesCell} title={lead.notes}>{lead.notes}</div>
          </div>
        )
      })}
    </div>
  )
}

const lv = {
  tableCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '14px', overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  head: {
    display: 'grid',
    gridTemplateColumns: '180px 120px 140px 130px 70px 1fr',
    padding: '10px 18px',
    backgroundColor: '#FAFAF8', borderBottom: '1px solid #F1F5F9',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600', color: '#94A3B8',
    textTransform: 'uppercase', letterSpacing: '0.05em',
    cursor: 'pointer', userSelect: 'none',
  },
  headCell: { display: 'flex', alignItems: 'center' },
  row: {
    display: 'grid',
    gridTemplateColumns: '180px 120px 140px 130px 70px 1fr',
    padding: '12px 18px',
    borderBottom: '1px solid #F8F9FA',
    alignItems: 'center',
    transition: 'background-color 120ms ease',
  },
  nameCell: {},
  nameBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
    background: 'none', border: 'none', padding: 0, cursor: 'pointer',
    display: 'block', textAlign: 'left',
    transition: 'color 150ms ease',
  },
  contactSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8', marginTop: '1px',
  },
  cell: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A' },
  mono: { fontFamily: "'DM Mono', monospace", fontSize: '12px' },
  badge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    borderRadius: '20px', padding: '2px 9px', display: 'inline-block',
  },
  stalePip: { color: '#D0342C' },
  notesCell: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#64748B',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    paddingRight: '8px',
  },
}

// ── Kanban view ───────────────────────────────────────────────────────────────

function KanbanCard({ lead, onSelect, dragging }) {
  const sm    = STAGE_META[lead.status] || STAGE_META.New
  const srcm  = SOURCE_META[lead.source] || SOURCE_META['Cold Outreach']
  const stale = isStale(lead)
  const days  = daysSince(lead.createdDate)

  return (
    <div
      draggable
      onDragStart={e => { e.dataTransfer.setData('leadId', lead.id); e.dataTransfer.effectAllowed = 'move' }}
      onClick={() => onSelect(lead)}
      style={{
        ...k.card,
        opacity: dragging === lead.id ? 0.5 : 1,
        borderLeft: stale ? '3px solid #D0342C' : '3px solid transparent',
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'none' }}
    >
      <div style={k.cardName}>{lead.name}</div>
      <div style={k.cardMeta}>
        <span style={{ ...k.srcBadge, color: srcm.color, backgroundColor: srcm.bg }}>{lead.source}</span>
        <span style={k.days}>{days}d</span>
      </div>
      {stale && (
        <div style={k.staleChip}>
          {lead.lastContact ? `${daysSince(lead.lastContact)}d no contact` : 'Not contacted'}
        </div>
      )}
    </div>
  )
}

function KanbanColumn({ stage, leads, onSelect, onDrop, dragOver, setDragOver, dragging }) {
  const meta = STAGE_META[stage] || STAGE_META.New
  const isOver = dragOver === stage

  return (
    <div
      style={{
        ...k.col,
        backgroundColor: isOver ? meta.colBg : '#F8F9FA',
        borderColor: isOver ? meta.color : 'transparent',
      }}
      onDragOver={e => { e.preventDefault(); setDragOver(stage) }}
      onDragLeave={() => setDragOver(null)}
      onDrop={e => { e.preventDefault(); onDrop(e, stage); setDragOver(null) }}
    >
      <div style={k.colHead}>
        <span style={{ ...k.stageLabel, color: meta.color }}>{stage}</span>
        <span style={{ ...k.colCount, color: meta.color, backgroundColor: meta.bg }}>
          {leads.length}
        </span>
      </div>
      <div style={k.cards}>
        {leads.map(l => (
          <KanbanCard key={l.id} lead={l} onSelect={onSelect} dragging={dragging} />
        ))}
        {leads.length === 0 && (
          <div style={{ ...k.empty, borderColor: isOver ? meta.color : '#E2E8F0' }}>
            {isOver ? 'Drop here' : 'Empty'}
          </div>
        )}
      </div>
    </div>
  )
}

const k = {
  col: {
    flex: '0 0 200px', borderRadius: '12px',
    border: '2px dashed transparent',
    padding: '12px', transition: 'background-color 150ms, border-color 150ms',
    minHeight: '300px',
  },
  colHead: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: '10px',
  },
  stageLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.05em',
  },
  colCount: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', fontWeight: '700',
    borderRadius: '10px', padding: '1px 7px',
  },
  cards: { display: 'flex', flexDirection: 'column', gap: '8px' },
  card: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '8px', padding: '10px 12px',
    cursor: 'grab', transition: 'transform 150ms, box-shadow 150ms',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  },
  cardName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A', marginBottom: '6px',
  },
  cardMeta: { display: 'flex', alignItems: 'center', gap: '6px' },
  srcBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600',
    borderRadius: '4px', padding: '2px 6px',
  },
  days: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8',
  },
  staleChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600',
    color: '#D0342C', marginTop: '6px',
  },
  empty: {
    border: '2px dashed', borderRadius: '6px',
    padding: '20px', textAlign: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#94A3B8',
    transition: 'border-color 150ms',
  },
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AgentLeads() {
  const [leads,        setLeads]        = useState(INIT_LEADS.map(l => ({ ...l })))
  const [view,         setView]         = useState('list')
  const [filter,       setFilter]       = useState('All')
  const [selectedLead, setSelectedLead] = useState(null)
  const [dragging,     setDragging]     = useState(null)
  const [dragOver,     setDragOver]     = useState(null)

  function updateStatus(id, status) {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l))
    if (selectedLead?.id === id) setSelectedLead(prev => ({ ...prev, status }))
  }

  function updateNotes(id, notes) {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, notes } : l))
  }

  function onDrop(e, stage) {
    const id = e.dataTransfer.getData('leadId')
    if (id) updateStatus(id, stage)
    setDragging(null)
  }

  const pipeline = leads.filter(l => PIPELINE_STAGES.includes(l.status))
  const staleCount = pipeline.filter(isStale).length

  const FILTER_OPTS = ['All', ...STAGES]
  const counts = Object.fromEntries(STAGES.map(s => [s, leads.filter(l => l.status === s).length]))
  counts.All = leads.length

  const filtered = filter === 'All' ? leads : leads.filter(l => l.status === filter)

  const byStage = Object.fromEntries(STAGES.map(s => [s, leads.filter(l => l.status === s)]))

  return (
    <div className="fade-in" style={s.page}>

      {/* ── Header ──────────────────────────────── */}
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Pipeline</h1>
          <p style={s.sub}>{pipeline.length} active leads{staleCount > 0 ? ` · ${staleCount} need follow-up` : ''}</p>
        </div>
        {/* View toggle */}
        <div style={s.viewToggle}>
          <button onClick={() => setView('list')} style={{ ...s.viewBtn, ...(view === 'list' ? s.viewBtnActive : {}) }}>
            ≡ List
          </button>
          <button onClick={() => setView('kanban')} style={{ ...s.viewBtn, ...(view === 'kanban' ? s.viewBtnActive : {}) }}>
            ⊞ Kanban
          </button>
        </div>
      </div>

      {/* ── Pipeline summary ─────────────────────── */}
      <div style={s.summaryBar}>
        {STAGES.map((st, i) => {
          const meta = STAGE_META[st]
          return (
            <div key={st} style={{ ...s.summaryItem, borderRight: i < STAGES.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
              <div style={{ ...s.summaryCount, color: meta.color }}>{counts[st]}</div>
              <div style={s.summaryLabel}>{st}</div>
            </div>
          )
        })}
      </div>

      {/* ── Filter pills (list view only) ────────── */}
      {view === 'list' && (
        <div style={s.pills}>
          {['All', ...STAGES].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              ...s.pill,
              backgroundColor: filter === f ? '#0F172A' : '#FFFFFF',
              color:           filter === f ? '#F8F9FA' : '#64748B',
              borderColor:     filter === f ? '#0F172A' : '#E2E8F0',
            }}>
              {f}
              <span style={{ ...s.pillCnt, backgroundColor: filter === f ? 'rgba(255,255,255,0.2)' : '#F1F5F9', color: filter === f ? '#F8F9FA' : '#64748B' }}>
                {counts[f] ?? filtered.length}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* ── Views ───────────────────────────────── */}
      {view === 'list' && (
        <ListView
          leads={filtered}
          onSelect={setSelectedLead}
          onUpdateStatus={updateStatus}
        />
      )}

      {view === 'kanban' && (
        <div style={s.kanbanWrap}>
          {STAGES.map(stage => (
            <KanbanColumn
              key={stage}
              stage={stage}
              leads={byStage[stage] || []}
              onSelect={setSelectedLead}
              onDrop={onDrop}
              dragOver={dragOver}
              setDragOver={setDragOver}
              dragging={dragging}
            />
          ))}
        </div>
      )}

      {/* ── Lead detail drawer ───────────────────── */}
      {selectedLead && (
        <LeadDetailDrawer
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdateStatus={updateStatus}
          onUpdateNotes={updateNotes}
        />
      )}
    </div>
  )
}

// ── Page styles ───────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '1200px', width: '100%' },

  header: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '20px', gap: '16px',
  },

  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px', fontWeight: '600',
    color: '#0F172A', letterSpacing: '-0.03em', marginBottom: '6px',
  },

  sub: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#64748B' },

  viewToggle: {
    display: 'flex', gap: '4px',
    backgroundColor: '#F1F5F9', borderRadius: '8px', padding: '3px', flexShrink: 0,
  },

  viewBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500',
    padding: '5px 14px', border: 'none',
    borderRadius: '6px', cursor: 'pointer',
    backgroundColor: 'transparent', color: '#64748B',
    transition: 'background-color 150ms, color 150ms',
  },

  viewBtnActive: { backgroundColor: '#FFFFFF', color: '#0F172A', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },

  summaryBar: {
    display: 'flex', backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0', borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    marginBottom: '16px', overflow: 'hidden',
  },

  summaryItem: {
    flex: 1, padding: '12px 0', textAlign: 'center',
  },

  summaryCount: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '20px', fontWeight: '600', lineHeight: 1, marginBottom: '4px',
  },

  summaryLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', color: '#94A3B8', fontWeight: '500',
  },

  pills: { display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' },

  pill: {
    display: 'flex', alignItems: 'center', gap: '6px',
    height: '30px', padding: '0 10px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500',
    border: '1px solid', borderRadius: '20px', cursor: 'pointer',
    transition: 'background-color 150ms, color 150ms',
  },

  pillCnt: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px', fontWeight: '600',
    borderRadius: '10px', padding: '1px 5px',
  },

  kanbanWrap: {
    display: 'flex', gap: '8px',
    overflowX: 'auto', paddingBottom: '12px',
    alignItems: 'flex-start',
  },
}
