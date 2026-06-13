/**
 * OwnerLeads.jsx — Firm-wide lead pipeline for Sarah Mitchell.
 * All 10 leads · all agents · list + kanban views · reassign agent · lead detail drawer
 */

import { useState, useMemo } from 'react'
import { IconAlertTriangle, IconX } from '../../components/icons'
import { LEADS, AGENTS, AGENT_MAP } from '../../data/mockData'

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
  return Math.floor((TODAY - new Date(dateStr)) / (1000 * 60 * 60 * 24))
}

function isStale(lead) {
  const days = lead.lastContact ? daysSince(lead.lastContact) : daysSince(lead.createdDate)
  return lead.lastContact ? days >= 7 : days >= 2
}

// ── Lead detail drawer ────────────────────────────────────────────────────────

function LeadDetailDrawer({ lead, onClose, onUpdateStatus, onReassign }) {
  const [note, setNote]   = useState('')
  const [notes, setNotes] = useState([
    { id: 'n0', content: lead.notes, ts: lead.createdDate + ' · 9:00 AM' }
  ])
  const agent   = AGENT_MAP[lead.assignedAgentId]
  const stageMeta = STAGE_META[lead.status] || STAGE_META.New
  const stale   = isStale(lead)

  function addNote() {
    if (!note.trim()) return
    setNotes(prev => [{
      id: 'n' + Date.now(), content: note.trim(),
      ts: 'Jun 7, 2026 · ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    }, ...prev])
    setNote('')
  }

  return (
    <div style={dr.overlay} onClick={onClose}>
      <div style={dr.drawer} onClick={e => e.stopPropagation()}>
        <div style={dr.head}>
          <div>
            <div style={dr.name}>{lead.name}</div>
            <div style={dr.contact}>{lead.email} · {lead.phone}</div>
          </div>
          <button onClick={onClose} style={dr.closeBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F8F9FA'}
          ><IconX size={12} color="#64748B" /></button>
        </div>

        <div style={dr.section}>
          {[
            ['Stage', (
              <select value={lead.status} onChange={e => onUpdateStatus(lead.id, e.target.value)}
                style={{ ...dr.stageSelect, color: stageMeta.color, backgroundColor: stageMeta.bg }}>
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            )],
            ['Assigned to', (
              <select value={lead.assignedAgentId} onChange={e => onReassign(lead.id, e.target.value)}
                style={dr.agentSelect}>
                {AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            )],
            ['Source',       <span style={{ ...dr.srcBadge, color: SOURCE_META[lead.source]?.color, backgroundColor: SOURCE_META[lead.source]?.bg }}>{lead.source}</span>],
            ['Created',      lead.createdDate],
            ['Last contact', <span style={{ color: stale ? '#D0342C' : '#0F172A' }}>{lead.lastContact || 'Never'}{stale && <span style={{ marginLeft: '6px', verticalAlign: 'middle' }}><IconAlertTriangle size={12} color="#D0342C" /></span>}</span>],
            ['Days in pipeline', daysSince(lead.createdDate) + ' days'],
          ].map(([label, val]) => (
            <div key={label} style={dr.row}>
              <span style={dr.fieldLabel}>{label}</span>
              <span style={dr.fieldValue}>{val}</span>
            </div>
          ))}
        </div>

        {/* Agent chip */}
        {agent && (
          <div style={dr.agentChip}>
            <div style={{ ...dr.agentAvatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
            <div>
              <div style={dr.agentName}>{agent.name}</div>
              <div style={dr.agentRegion}>{agent.region}</div>
            </div>
          </div>
        )}

        <div style={dr.sectionHead}>Notes</div>
        <div style={dr.section}>
          <textarea value={note} onChange={e => setNote(e.target.value)}
            placeholder="Add a note…" style={dr.textarea} rows={2} />
          <button onClick={addNote} style={dr.addBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
          >Add Note</button>
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notes.map(n => (
              <div key={n.id} style={dr.noteCard}>
                <div style={dr.noteTs}>{n.ts}</div>
                <div style={dr.noteText}>{n.content}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const dr = {
  overlay: { position: 'fixed', inset: 0, zIndex: 300, backgroundColor: 'rgba(15,23,42,0.3)', backdropFilter: 'blur(2px)' },
  drawer:  { position: 'absolute', top: 0, right: 0, bottom: 0, width: '400px', backgroundColor: '#FFFFFF', borderLeft: '1px solid #E2E8F0', boxShadow: '-8px 0 32px rgba(0,0,0,0.12)', overflowY: 'auto' },
  head:    { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '20px', borderBottom: '1px solid #F1F5F9' },
  name:    { fontFamily: "'Playfair Display', serif", fontSize: '18px', fontWeight: '600', color: '#0F172A', marginBottom: '3px' },
  contact: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#64748B' },
  closeBtn:{ width: '28px', height: '28px', border: 'none', backgroundColor: '#F8F9FA', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background-color 150ms' },
  section: { padding: '14px 20px', borderBottom: '1px solid #F8F9FA' },
  sectionHead: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '12px 20px 4px' },
  row:     { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', gap: '12px' },
  fieldLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8', flexShrink: 0 },
  fieldValue: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A' },
  stageSelect: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '600', border: 'none', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', outline: 'none' },
  agentSelect: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', outline: 'none', backgroundColor: '#FAFAF8' },
  srcBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', borderRadius: '4px', padding: '2px 7px' },
  agentChip: { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 20px', borderBottom: '1px solid #F8F9FA' },
  agentAvatar: { width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#F8F9FA' },
  agentName: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A' },
  agentRegion: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8' },
  textarea: { width: '100%', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A', lineHeight: '1.5', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '8px 10px', outline: 'none', resize: 'vertical', boxSizing: 'border-box', backgroundColor: '#FAFAF8', display: 'block', marginBottom: '8px' },
  addBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', color: '#F8F9FA', backgroundColor: '#0F172A', border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', transition: 'background-color 150ms' },
  noteCard: { backgroundColor: '#FAFAF8', border: '1px solid #F1F5F9', borderRadius: '6px', padding: '8px 10px' },
  noteTs: { fontFamily: "'DM Mono', monospace", fontSize: '10px', color: '#94A3B8', marginBottom: '4px' },
  noteText: { fontFamily: "'DM Sans', sans-serif", fontSize: '12.5px', color: '#0F172A', lineHeight: '1.5' },
}

// ── Kanban card + column ──────────────────────────────────────────────────────

function KanbanCard({ lead, onSelect, dragging }) {
  const srcm  = SOURCE_META[lead.source] || SOURCE_META['Cold Outreach']
  const agent = AGENT_MAP[lead.assignedAgentId]
  const stale = isStale(lead)
  return (
    <div
      draggable
      onDragStart={e => { e.dataTransfer.setData('leadId', lead.id); e.dataTransfer.effectAllowed = 'move' }}
      onClick={() => onSelect(lead)}
      style={{ ...k.card, opacity: dragging === lead.id ? 0.5 : 1, borderLeft: stale ? '3px solid #D0342C' : '3px solid transparent' }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'none' }}
    >
      <div style={k.cardName}>{lead.name}</div>
      <div style={k.cardRow}>
        <span style={{ ...k.srcBadge, color: srcm.color, backgroundColor: srcm.bg }}>{lead.source}</span>
        {agent && <span style={{ ...k.agentPill, backgroundColor: agent.avatarColor }}>{agent.initials}</span>}
        <span style={k.days}>{daysSince(lead.createdDate)}d</span>
      </div>
      {stale && <div style={k.staleChip}>{lead.lastContact ? `${daysSince(lead.lastContact)}d no contact` : 'Not contacted'}</div>}
    </div>
  )
}

function KanbanCol({ stage, leads, onSelect, onDrop, dragOver, setDragOver, dragging }) {
  const meta = STAGE_META[stage] || STAGE_META.New
  const isOver = dragOver === stage
  return (
    <div
      style={{ ...k.col, backgroundColor: isOver ? meta.colBg : '#F8F9FA', borderColor: isOver ? meta.color : 'transparent' }}
      onDragOver={e => { e.preventDefault(); setDragOver(stage) }}
      onDragLeave={() => setDragOver(null)}
      onDrop={e => { e.preventDefault(); onDrop(e, stage); setDragOver(null) }}
    >
      <div style={k.colHead}>
        <span style={{ ...k.stageLabel, color: meta.color }}>{stage}</span>
        <span style={{ ...k.colCount, color: meta.color, backgroundColor: meta.bg }}>{leads.length}</span>
      </div>
      <div style={k.cards}>
        {leads.map(l => <KanbanCard key={l.id} lead={l} onSelect={onSelect} dragging={dragging} />)}
        {leads.length === 0 && (
          <div style={{ ...k.empty, borderColor: isOver ? meta.color : '#E2E8F0' }}>{isOver ? 'Drop here' : 'Empty'}</div>
        )}
      </div>
    </div>
  )
}

const k = {
  col: { flex: '0 0 190px', borderRadius: '12px', border: '2px dashed transparent', padding: '12px', transition: 'background-color 150ms, border-color 150ms', minHeight: '280px' },
  colHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' },
  stageLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' },
  colCount: { fontFamily: "'DM Mono', monospace", fontSize: '11px', fontWeight: '700', borderRadius: '10px', padding: '1px 7px' },
  cards: { display: 'flex', flexDirection: 'column', gap: '8px' },
  card: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 12px', cursor: 'grab', transition: 'transform 150ms, box-shadow 150ms', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  cardName: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A', marginBottom: '6px' },
  cardRow: { display: 'flex', alignItems: 'center', gap: '5px' },
  srcBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', borderRadius: '4px', padding: '2px 6px' },
  agentPill: { width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '8px', fontWeight: '700', color: '#F8F9FA' },
  days: { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8', marginLeft: 'auto' },
  staleChip: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', color: '#D0342C', marginTop: '5px' },
  empty: { border: '2px dashed', borderRadius: '6px', padding: '20px', textAlign: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8', transition: 'border-color 150ms' },
}

// ── Main component ────────────────────────────────────────────────────────────

export default function OwnerLeads() {
  const [leads,        setLeads]        = useState(LEADS.map(l => ({ ...l })))
  const [view,         setView]         = useState('list')
  const [filter,       setFilter]       = useState('All')
  const [agentFilter,  setAgentFilter]  = useState('All')
  const [selectedLead, setSelectedLead] = useState(null)
  const [dragging,     setDragging]     = useState(null)
  const [dragOver,     setDragOver]     = useState(null)

  function updateStatus(id, status) {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l))
    if (selectedLead?.id === id) setSelectedLead(prev => ({ ...prev, status }))
  }

  function reassign(id, agentId) {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, assignedAgentId: agentId } : l))
    if (selectedLead?.id === id) setSelectedLead(prev => ({ ...prev, assignedAgentId: agentId }))
  }

  function onDrop(e, stage) {
    const id = e.dataTransfer.getData('leadId')
    if (id) updateStatus(id, stage)
    setDragging(null)
  }

  const pipeline   = leads.filter(l => PIPELINE_STAGES.includes(l.status))
  const staleCount = pipeline.filter(isStale).length
  const counts     = Object.fromEntries(STAGES.map(s => [s, leads.filter(l => l.status === s).length]))
  counts.All       = leads.length

  const filtered = useMemo(() => {
    let list = leads
    if (filter !== 'All')      list = list.filter(l => l.status === filter)
    if (agentFilter !== 'All') list = list.filter(l => l.assignedAgentId === agentFilter)
    return list
  }, [leads, filter, agentFilter])

  const byStage = Object.fromEntries(
    STAGES.map(s => [s, filtered.filter(l => l.status === s)])
  )

  return (
    <div className="fade-in" style={p.page}>

      <div style={p.header}>
        <div>
          <h1 style={p.title}>Pipeline</h1>
          <p style={p.sub}>{pipeline.length} active leads · {staleCount > 0 ? `${staleCount} stale` : 'all up to date'} · {leads.length} total</p>
        </div>
        <div style={p.controls}>
          <select value={agentFilter} onChange={e => setAgentFilter(e.target.value)} style={p.agentSelect}>
            <option value="All">All agents</option>
            {AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <div style={p.viewToggle}>
            <button onClick={() => setView('list')} style={{ ...p.viewBtn, ...(view === 'list' ? p.viewBtnActive : {}) }}>≡ List</button>
            <button onClick={() => setView('kanban')} style={{ ...p.viewBtn, ...(view === 'kanban' ? p.viewBtnActive : {}) }}>⊞ Kanban</button>
          </div>
        </div>
      </div>

      {/* Summary bar */}
      <div style={p.summaryBar}>
        {STAGES.map((st, i) => {
          const meta = STAGE_META[st]
          return (
            <div key={st} style={{ ...p.summaryItem, borderRight: i < STAGES.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
              <div style={{ ...p.summaryCount, color: meta.color }}>{counts[st]}</div>
              <div style={p.summaryLabel}>{st}</div>
            </div>
          )
        })}
      </div>

      {/* Filter pills (list only) */}
      {view === 'list' && (
        <div style={p.pills}>
          {['All', ...STAGES].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              ...p.pill,
              backgroundColor: filter === f ? '#0F172A' : '#FFFFFF',
              color:           filter === f ? '#F8F9FA' : '#64748B',
              borderColor:     filter === f ? '#0F172A' : '#E2E8F0',
            }}>
              {f}
              <span style={{ ...p.pillCnt, backgroundColor: filter === f ? 'rgba(255,255,255,0.2)' : '#F1F5F9', color: filter === f ? '#F8F9FA' : '#64748B' }}>
                {filter === f ? filtered.length : counts[f] ?? leads.length}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* List view table */}
      {view === 'list' && (
        <div style={p.tableCard}>
          <div style={p.tableHead}>
            {['Name', 'Agent', 'Source', 'Stage', 'Last Contact', 'Days In', 'Notes'].map(h => (
              <div key={h} style={p.th}>{h}</div>
            ))}
          </div>
          {filtered.map(lead => {
            const sm    = STAGE_META[lead.status] || STAGE_META.New
            const srcm  = SOURCE_META[lead.source] || SOURCE_META['Cold Outreach']
            const agent = AGENT_MAP[lead.assignedAgentId]
            const stale = isStale(lead)
            const days  = daysSince(lead.createdDate)
            return (
              <div key={lead.id} style={p.tr}>
                <div>
                  <button onClick={() => setSelectedLead(lead)} style={p.nameBtn}
                    onMouseEnter={e => e.currentTarget.style.color = '#6366F1'}
                    onMouseLeave={e => e.currentTarget.style.color = '#0F172A'}
                  >{lead.name}</button>
                  <div style={p.emailSub}>{lead.email}</div>
                </div>
                <div style={p.agentCell}>
                  {agent && (
                    <>
                      <div style={{ ...p.agentDot, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
                      <span style={p.agentLabel}>{agent.name.split(' ')[0]}</span>
                    </>
                  )}
                </div>
                <div><span style={{ ...p.badge, color: srcm.color, backgroundColor: srcm.bg }}>{lead.source}</span></div>
                <div><span style={{ ...p.badge, color: sm.color, backgroundColor: sm.bg }}>{lead.status}</span></div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: stale ? '#D0342C' : '#64748B' }}>
                  {lead.lastContact || '—'}{stale && <span style={{ marginLeft: '6px', verticalAlign: 'middle' }}><IconAlertTriangle size={12} color="#D0342C" /></span>}
                </div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#0F172A' }}>{days}d</div>
                <div style={p.notesCell} title={lead.notes}>{lead.notes}</div>
              </div>
            )
          })}
        </div>
      )}

      {/* Kanban view */}
      {view === 'kanban' && (
        <div style={p.kanbanWrap}>
          {STAGES.map(stage => (
            <KanbanCol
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

      {selectedLead && (
        <LeadDetailDrawer
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdateStatus={updateStatus}
          onReassign={reassign}
        />
      )}
    </div>
  )
}

const p = {
  page: { maxWidth: '1400px', width: '100%' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px', gap: '16px' },
  title: { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '28px', fontWeight: '600', color: '#0F172A', letterSpacing: '-0.03em', marginBottom: '6px' },
  sub: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#64748B' },
  controls: { display: 'flex', gap: '10px', alignItems: 'center', flexShrink: 0 },
  agentSelect: { height: '34px', padding: '0 12px', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', cursor: 'pointer' },
  viewToggle: { display: 'flex', gap: '4px', backgroundColor: '#F1F5F9', borderRadius: '8px', padding: '3px' },
  viewBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', padding: '5px 14px', border: 'none', borderRadius: '6px', cursor: 'pointer', backgroundColor: 'transparent', color: '#64748B', transition: 'background-color 150ms, color 150ms' },
  viewBtnActive: { backgroundColor: '#FFFFFF', color: '#0F172A', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },
  summaryBar: { display: 'flex', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', marginBottom: '16px', overflow: 'hidden' },
  summaryItem: { flex: 1, padding: '12px 0', textAlign: 'center' },
  summaryCount: { fontFamily: "'DM Mono', monospace", fontSize: '20px', fontWeight: '600', lineHeight: 1, marginBottom: '4px' },
  summaryLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', color: '#94A3B8', fontWeight: '500' },
  pills: { display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' },
  pill: { display: 'flex', alignItems: 'center', gap: '6px', height: '30px', padding: '0 10px', fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', border: '1px solid', borderRadius: '20px', cursor: 'pointer', transition: 'background-color 150ms, color 150ms' },
  pillCnt: { fontFamily: "'DM Mono', monospace", fontSize: '10px', fontWeight: '600', borderRadius: '10px', padding: '1px 5px' },
  tableCard: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
  tableHead: { display: 'grid', gridTemplateColumns: '170px 120px 110px 140px 130px 70px 1fr', padding: '10px 18px', backgroundColor: '#FAFAF8', borderBottom: '1px solid #F1F5F9', fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' },
  th: {},
  tr: { display: 'grid', gridTemplateColumns: '170px 120px 110px 140px 130px 70px 1fr', padding: '12px 18px', borderBottom: '1px solid #F8F9FA', alignItems: 'center' },
  nameBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A', background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'block', textAlign: 'left', transition: 'color 150ms' },
  emailSub: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8', marginTop: '1px' },
  agentCell: { display: 'flex', alignItems: 'center', gap: '6px' },
  agentDot: { width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '9px', fontWeight: '700', color: '#F8F9FA' },
  agentLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A' },
  badge: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', borderRadius: '20px', padding: '2px 8px', display: 'inline-block' },
  notesCell: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: '8px' },
  kanbanWrap: { display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', alignItems: 'flex-start' },
}
