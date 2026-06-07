import { useState } from 'react'
import { LEADS } from '../../data/agents'

const STATUS_ORDER = ['New', 'Contacted', 'In Progress', 'Converted']

function statusStyle(status) {
  if (status === 'New') return { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)', border: 'rgba(196,127,90,0.2)' }
  if (status === 'Contacted') return { color: '#6B6A63', bg: 'rgba(107,106,99,0.08)', border: 'rgba(107,106,99,0.18)' }
  if (status === 'In Progress') return { color: '#1A1A18', bg: 'rgba(26,26,24,0.06)', border: 'rgba(26,26,24,0.14)' }
  if (status === 'Converted') return { color: '#2D6A4F', bg: 'rgba(45,106,79,0.1)', border: 'rgba(45,106,79,0.2)' }
  return {}
}

const FILTERS = ['All', ...STATUS_ORDER]

export default function AgentLeads() {
  const [filter, setFilter] = useState('All')
  const [leads, setLeads] = useState(LEADS)
  const [editingNote, setEditingNote] = useState(null)
  const [noteText, setNoteText] = useState('')

  const filtered = filter === 'All' ? leads : leads.filter(l => l.status === filter)

  const setStatus = (id, status) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l))
  }

  const startEditNote = (lead) => {
    setEditingNote(lead.id)
    setNoteText(lead.notes)
  }

  const saveNote = (id) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, notes: noteText } : l))
    setEditingNote(null)
  }

  const totalByStatus = (s) => leads.filter(l => l.status === s).length

  return (
    <div className="fade-in">

      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Leads</h1>
          <p style={styles.pageSub}>{leads.filter(l => l.status !== 'Converted').length} active · {totalByStatus('Converted')} converted</p>
        </div>
      </div>

      {/* ── Pipeline summary ── */}
      <div style={styles.pipeline}>
        {STATUS_ORDER.map((s, i) => {
          const count = totalByStatus(s)
          const st = statusStyle(s)
          return (
            <div key={s} style={styles.pipelineStage}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{
                  ...styles.stageBadge,
                  color: st.color,
                  backgroundColor: st.bg,
                  borderColor: st.border,
                }}>
                  {s}
                </span>
              </div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '28px', fontWeight: '500', color: '#1A1A18', lineHeight: 1 }}>
                {count}
              </div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#9B9A93', marginTop: '4px' }}>
                {count === 1 ? 'lead' : 'leads'}
              </div>
              {i < STATUS_ORDER.length - 1 && (
                <svg style={styles.pipelineArrow} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C8C5BC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              )}
            </div>
          )
        })}
      </div>

      {/* ── Filter ── */}
      <div style={styles.filterRow}>
        {FILTERS.map(f => (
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
          </button>
        ))}
      </div>

      {/* ── Leads table ── */}
      <div style={styles.table}>
        {/* Table header */}
        <div style={styles.tableHeader}>
          <div style={{ flex: 1.4 }}>Name</div>
          <div style={{ flex: 1 }}>Contact</div>
          <div style={{ flex: 0.7 }}>Source</div>
          <div style={{ flex: 0.7 }}>Status</div>
          <div style={{ flex: 0.6 }}>Date Added</div>
          <div style={{ flex: 1.8 }}>Notes</div>
        </div>

        {/* Lead rows */}
        {filtered.map((lead, i) => (
          <LeadRow
            key={lead.id}
            lead={lead}
            isLast={i === filtered.length - 1}
            isEditingNote={editingNote === lead.id}
            noteText={editingNote === lead.id ? noteText : lead.notes}
            onSetStatus={setStatus}
            onStartEditNote={startEditNote}
            onSaveNote={saveNote}
            onNoteChange={setNoteText}
          />
        ))}
      </div>

    </div>
  )
}

function LeadRow({ lead, isLast, isEditingNote, noteText, onSetStatus, onStartEditNote, onSaveNote, onNoteChange }) {
  const [hovered, setHovered] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const st = statusStyle(lead.status)

  return (
    <div
      style={{
        ...styles.leadRow,
        borderBottom: isLast ? 'none' : '1px solid #F0EDE6',
        backgroundColor: hovered ? '#FDFCFA' : 'transparent',
        transition: 'background-color 150ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setStatusOpen(false) }}
    >
      {/* Name + initials */}
      <div style={{ flex: 1.4, display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={styles.leadAvatar}>{lead.name.split(' ').map(n => n[0]).join('')}</div>
        <div>
          <div style={styles.leadName}>{lead.name}</div>
        </div>
      </div>

      {/* Contact */}
      <div style={{ flex: 1 }}>
        <div style={styles.leadContact}>{lead.email}</div>
        <div style={styles.leadPhone}>{lead.phone}</div>
      </div>

      {/* Source */}
      <div style={{ flex: 0.7 }}>
        <span style={styles.sourceTag}>{lead.source}</span>
      </div>

      {/* Status (clickable dropdown) */}
      <div style={{ flex: 0.7, position: 'relative' }}>
        <button
          style={{
            ...styles.statusBtn,
            color: st.color,
            backgroundColor: st.bg,
            borderColor: st.border,
          }}
          onClick={() => setStatusOpen(o => !o)}
        >
          {lead.status}
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {statusOpen && (
          <div className="notif-panel" style={styles.statusDropdown}>
            {['New', 'Contacted', 'In Progress', 'Converted'].map(s => {
              const ss = statusStyle(s)
              return (
                <button
                  key={s}
                  style={{
                    ...styles.statusOption,
                    color: ss.color,
                    backgroundColor: s === lead.status ? ss.bg : 'transparent',
                  }}
                  onMouseEnter={e => { if (s !== lead.status) e.currentTarget.style.backgroundColor = '#F5F3EF' }}
                  onMouseLeave={e => { if (s !== lead.status) e.currentTarget.style.backgroundColor = 'transparent' }}
                  onClick={() => { onSetStatus(lead.id, s); setStatusOpen(false) }}
                >
                  {s}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Date added */}
      <div style={{ flex: 0.6 }}>
        <span style={styles.dateLabel}>{lead.date}</span>
      </div>

      {/* Notes */}
      <div style={{ flex: 1.8 }}>
        {isEditingNote ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <textarea
              style={styles.noteInput}
              value={noteText}
              onChange={e => onNoteChange(e.target.value)}
              rows={2}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '6px' }}>
              <button style={styles.noteSave} onClick={() => onSaveNote(lead.id)}>Save</button>
              <button style={styles.noteCancel} onClick={() => onSaveNote(lead.id)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div
            style={{ ...styles.noteText, cursor: 'pointer' }}
            onClick={() => onStartEditNote(lead)}
            title="Click to edit"
          >
            {lead.notes || <span style={{ color: '#C8C5BC', fontStyle: 'italic' }}>Add notes…</span>}
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  header: {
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

  pipeline: {
    display: 'flex',
    alignItems: 'center',
    gap: '0',
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    padding: '20px 28px',
    marginBottom: '20px',
  },

  pipelineStage: {
    position: 'relative',
    flex: 1,
    paddingRight: '32px',
  },

  stageBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    padding: '3px 9px',
    borderRadius: '20px',
    border: '1px solid',
  },

  pipelineArrow: {
    position: 'absolute',
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
  },

  filterRow: {
    display: 'flex',
    gap: '6px',
    marginBottom: '16px',
  },

  filterPill: {
    padding: '6px 14px',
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

  table: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  tableHeader: {
    display: 'flex',
    gap: '16px',
    padding: '12px 24px',
    borderBottom: '1px solid #F0EDE6',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#9B9A93',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    backgroundColor: '#FDFCFA',
  },

  leadRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    padding: '16px 24px',
  },

  leadAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#E8E6DF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B6A63',
    flexShrink: 0,
  },

  leadName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#1A1A18',
  },

  leadContact: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#6B6A63',
    marginBottom: '2px',
  },

  leadPhone: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
  },

  sourceTag: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#6B6A63',
    backgroundColor: '#F5F3EF',
    border: '1px solid #E8E6DF',
    borderRadius: '5px',
    padding: '3px 8px',
    fontWeight: '500',
  },

  statusBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '4px 10px',
    borderRadius: '20px',
    border: '1px solid',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'opacity 150ms ease',
    background: 'none',
    whiteSpace: 'nowrap',
  },

  statusDropdown: {
    position: 'absolute',
    top: 'calc(100% + 4px)',
    left: 0,
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
    borderRadius: '10px',
    boxShadow: '0 8px 24px rgba(26,26,24,0.10)',
    overflow: 'hidden',
    zIndex: 50,
    minWidth: '140px',
  },

  statusOption: {
    display: 'block',
    width: '100%',
    padding: '9px 14px',
    border: 'none',
    textAlign: 'left',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 100ms ease',
  },

  dateLabel: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
  },

  noteText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    lineHeight: '1.5',
    padding: '4px 6px',
    borderRadius: '6px',
    transition: 'background-color 150ms ease',
  },

  noteInput: {
    width: '100%',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#1A1A18',
    backgroundColor: '#FFFFFF',
    border: '1px solid #C47F5A',
    borderRadius: '8px',
    padding: '8px 10px',
    resize: 'none',
    outline: 'none',
    lineHeight: '1.5',
    boxShadow: '0 0 0 3px rgba(196,127,90,0.12)',
    boxSizing: 'border-box',
  },

  noteSave: {
    padding: '4px 12px',
    backgroundColor: '#C47F5A',
    color: '#FAF9F6',
    border: 'none',
    borderRadius: '6px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
  },

  noteCancel: {
    padding: '4px 10px',
    backgroundColor: 'transparent',
    color: '#6B6A63',
    border: '1px solid #E8E6DF',
    borderRadius: '6px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
  },
}
