/**
 * AgentLeads.jsx — Lead pipeline for Marcus Webb (a-001).
 * Pipeline summary · filter · lead cards with staleness highlighting · inline notes + status
 */

import { useState } from 'react'
import { leadsByAgent } from '../../data/mockData'

const AGENT_ID  = 'a-001'
const ALL_LEADS = leadsByAgent(AGENT_ID)

const STAGES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed Lost']

const STAGE_META = {
  New:          { color: '#6B6A63', bg: 'rgba(107,106,99,0.1)'  },
  Contacted:    { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)'  },
  'In Progress':{ color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)'   },
  Converted:    { color: '#1A1A18', bg: 'rgba(26,26,24,0.08)'   },
  'Closed Lost':{ color: '#D0342C', bg: 'rgba(208,52,44,0.1)'   },
}

const SOURCE_META = {
  Referral:      { color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)'   },
  Website:       { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)'  },
  LinkedIn:      { color: '#1A1A18', bg: 'rgba(26,26,24,0.08)'   },
  Seminar:       { color: '#6B6A63', bg: 'rgba(107,106,99,0.1)'  },
  'Cold Outreach':{ color: '#9B9A93', bg: 'rgba(155,154,147,0.1)'},
}

// Days since a date string like "May 30, 2026"
function daysSince(dateStr) {
  if (!dateStr) return null
  const then = new Date(dateStr)
  const now  = new Date('2026-06-07')
  return Math.floor((now - then) / (1000 * 60 * 60 * 24))
}

// ── Lead card ─────────────────────────────────────────────────────────────────

function LeadCard({ lead, onUpdateStatus, onUpdateNotes }) {
  const [editingNote, setEditingNote] = useState(false)
  const [noteVal,     setNoteVal]     = useState(lead.notes)
  const [hovered,     setHovered]     = useState(false)

  const stageMeta  = STAGE_META[lead.status]  || STAGE_META.New
  const sourceMeta = SOURCE_META[lead.source] || SOURCE_META['Cold Outreach']

  const daysSinceContact = lead.lastContact ? daysSince(lead.lastContact) : null
  const isStale = lead.lastContact ? daysSinceContact >= 7 : daysSince(lead.createdDate) >= 2
  const noContact = !lead.lastContact

  return (
    <div
      style={{
        ...s.card,
        boxShadow: hovered ? '0 4px 16px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.05)',
        transform: hovered ? 'translateY(-1px)' : 'none',
        borderLeft: isStale ? '3px solid #D0342C' : '3px solid transparent',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Top row ── */}
      <div style={s.cardTop}>
        <div style={s.cardLeft}>
          <div style={s.leadAvatar}>
            {lead.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
          </div>
          <div>
            <div style={s.leadName}>{lead.name}</div>
            <div style={s.leadContact}>{lead.email} · {lead.phone}</div>
          </div>
        </div>
        <div style={s.cardRight}>
          {isStale && (
            <span style={s.staleChip}>
              {noContact ? 'No contact' : `${daysSinceContact}d stale`}
            </span>
          )}
          <select
            value={lead.status}
            onChange={e => onUpdateStatus(lead.id, e.target.value)}
            style={{ ...s.stageSelect, color: stageMeta.color, backgroundColor: stageMeta.bg }}
          >
            {STAGES.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Meta row ── */}
      <div style={s.metaRow}>
        <span style={{ ...s.sourceBadge, color: sourceMeta.color, backgroundColor: sourceMeta.bg }}>
          {lead.source}
        </span>
        <span style={s.metaDot}>·</span>
        <span style={s.metaText}>Added {lead.createdDate}</span>
        {lead.lastContact && (
          <>
            <span style={s.metaDot}>·</span>
            <span style={s.metaText}>Last contact {lead.lastContact}</span>
          </>
        )}
        {!lead.lastContact && (
          <>
            <span style={s.metaDot}>·</span>
            <span style={{ ...s.metaText, color: '#D0342C', fontWeight: '500' }}>Never contacted</span>
          </>
        )}
      </div>

      {/* ── Notes ── */}
      <div style={s.notesSection}>
        {editingNote ? (
          <div style={s.noteEdit}>
            <textarea
              value={noteVal}
              onChange={e => setNoteVal(e.target.value)}
              style={s.noteTextarea}
              rows={3}
              autoFocus
            />
            <div style={s.noteActions}>
              <button
                onClick={() => { onUpdateNotes(lead.id, noteVal); setEditingNote(false) }}
                style={s.noteSave}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1A1A18'}
              >
                Save
              </button>
              <button
                onClick={() => { setNoteVal(lead.notes); setEditingNote(false) }}
                style={s.noteCancel}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#E8E6DF'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0EDE6'}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div style={s.noteView} onClick={() => setEditingNote(true)}>
            <span style={s.noteText}>{noteVal || 'No notes — click to add'}</span>
            <button style={s.editBtn}>Edit</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AgentLeads() {
  const [leads,  setLeads]  = useState(ALL_LEADS.map(l => ({ ...l })))
  const [filter, setFilter] = useState('All')

  function updateStatus(id, newStatus) {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l))
  }

  function updateNotes(id, notes) {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, notes } : l))
  }

  const pipeline = leads.filter(l => !['Converted', 'Closed Lost'].includes(l.status))
  const staleCount = pipeline.filter(l => {
    const days = l.lastContact ? daysSince(l.lastContact) : daysSince(l.createdDate)
    return days >= 2
  }).length

  const STAGE_COUNTS = STAGES.reduce((acc, st) => {
    acc[st] = leads.filter(l => l.status === st).length
    return acc
  }, {})

  const FILTERS = ['All', 'New', 'Contacted', 'In Progress', 'Converted', 'Closed Lost']

  const filtered = filter === 'All' ? leads : leads.filter(l => l.status === filter)

  return (
    <div className="fade-in" style={s.page}>

      {/* ── Header ──────────────────────────────── */}
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Pipeline</h1>
          <p style={s.sub}>{pipeline.length} active leads · {staleCount > 0 ? `${staleCount} need follow-up` : 'all up to date'}</p>
        </div>
      </div>

      {/* ── Pipeline summary bar ────────────────── */}
      <div style={s.summaryBar}>
        {STAGES.map((st, i) => {
          const count = STAGE_COUNTS[st]
          const meta  = STAGE_META[st]
          return (
            <div key={st} style={{
              ...s.summaryItem,
              borderRight: i < STAGES.length - 1 ? '1px solid #F0EDE6' : 'none',
            }}>
              <div style={{ ...s.summaryCount, color: meta.color }}>{count}</div>
              <div style={s.summaryLabel}>{st}</div>
            </div>
          )
        })}
      </div>

      {/* ── Filter pills ────────────────────────── */}
      <div style={s.pills}>
        {FILTERS.map(f => {
          const cnt = f === 'All' ? leads.length : STAGE_COUNTS[f] || 0
          return (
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
                {cnt}
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Lead cards ──────────────────────────── */}
      <div style={s.cardList}>
        {filtered.length === 0 ? (
          <div style={s.empty}>No leads in this stage.</div>
        ) : (
          filtered.map(lead => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onUpdateStatus={updateStatus}
              onUpdateNotes={updateNotes}
            />
          ))
        )}
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '900px', width: '100%' },
  header: { marginBottom: '24px' },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px', fontWeight: '600',
    color: '#1A1A18', letterSpacing: '-0.03em', marginBottom: '6px',
  },
  sub: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#6B6A63' },

  summaryBar: {
    display: 'flex', backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF', borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    marginBottom: '16px', overflow: 'hidden',
  },

  summaryItem: {
    flex: 1, padding: '14px 16px', textAlign: 'center',
  },

  summaryCount: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '22px', fontWeight: '600', lineHeight: 1, marginBottom: '4px',
  },

  summaryLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#9B9A93', fontWeight: '500',
  },

  pills: { display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' },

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

  cardList: { display: 'flex', flexDirection: 'column', gap: '12px' },

  card: {
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '12px', padding: '18px 20px',
    transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 120ms ease',
  },

  cardTop: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', gap: '16px', marginBottom: '10px',
  },

  cardLeft: { display: 'flex', alignItems: 'center', gap: '12px' },

  leadAvatar: {
    width: '38px', height: '38px', borderRadius: '50%',
    backgroundColor: '#1A1A18', color: '#FAF9F6',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', flexShrink: 0,
  },

  leadName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', fontWeight: '600', color: '#1A1A18',
  },

  leadContact: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#9B9A93', marginTop: '1px',
  },

  cardRight: { display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 },

  staleChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '700',
    color: '#D0342C', backgroundColor: 'rgba(208,52,44,0.1)',
    borderRadius: '4px', padding: '3px 8px',
  },

  stageSelect: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600',
    border: 'none', borderRadius: '6px',
    padding: '5px 10px', cursor: 'pointer', outline: 'none',
  },

  metaRow: {
    display: 'flex', alignItems: 'center', gap: '6px',
    marginBottom: '12px', flexWrap: 'wrap',
  },

  sourceBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    borderRadius: '4px', padding: '2px 7px',
  },

  metaDot: { color: '#D4D0C8', fontSize: '12px' },

  metaText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#6B6A63',
  },

  notesSection: {
    backgroundColor: '#FAFAF8',
    border: '1px solid #F0EDE6', borderRadius: '8px',
    padding: '10px 12px',
  },

  noteView: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', gap: '12px', cursor: 'pointer',
  },

  noteText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#1A1A18', lineHeight: '1.5', flex: 1,
  },

  editBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '500', color: '#C47F5A',
    background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
    padding: 0,
  },

  noteEdit: {},

  noteTextarea: {
    width: '100%', fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#1A1A18', lineHeight: '1.5',
    border: '1px solid #D4D0C8', borderRadius: '6px',
    padding: '8px 10px', outline: 'none', resize: 'vertical',
    boxSizing: 'border-box', backgroundColor: '#FFFFFF',
  },

  noteActions: { display: 'flex', gap: '8px', marginTop: '8px' },

  noteSave: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#FAF9F6',
    backgroundColor: '#1A1A18', border: 'none', borderRadius: '6px',
    padding: '6px 14px', cursor: 'pointer', transition: 'background-color 150ms',
  },

  noteCancel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#1A1A18',
    backgroundColor: '#F0EDE6', border: 'none', borderRadius: '6px',
    padding: '6px 14px', cursor: 'pointer', transition: 'background-color 150ms',
  },

  empty: {
    padding: '48px', textAlign: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#9B9A93',
  },
}
