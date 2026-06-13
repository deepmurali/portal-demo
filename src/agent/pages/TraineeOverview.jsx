/**
 * TraineeOverview.jsx — Lead Agent view for monitoring trainee onboarding progress.
 */

import { useState } from 'react'

const MILESTONES = [
  'Account setup complete',
  'Intro meeting with trainer',
  'Carrier portal access granted',
  'Self-paced study modules complete',
  'Practice cases reviewed',
  'Assessment passed',
  'First client shadow call',
  'Independent operation sign-off',
]

const STATUS_META = {
  'Not Started':  { color: '#94A3B8', bg: 'rgba(155,154,147,0.1)'  },
  'In Progress':  { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'   },
  'Needs Review': { color: '#6366F1', bg: 'rgba(99,102,241,0.1)'  },
  'Completed':    { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'   },
  'Blocked':      { color: '#D0342C', bg: 'rgba(208,52,44,0.1)'   },
}

const INITIAL_TRAINEES = [
  {
    id: 'tr-001',
    name: 'Jordan Mills',
    initials: 'JM',
    avatarColor: '#0EA5E9',
    startDate: 'May 19, 2026',
    status: 'In Progress',
    progress: 50,
    milestoneStates: [
      { done: true,  flagged: false, date: 'May 19, 2026' },
      { done: true,  flagged: false, date: 'May 20, 2026' },
      { done: true,  flagged: false, date: 'May 22, 2026' },
      { done: true,  flagged: false, date: 'May 28, 2026' },
      { done: false, flagged: false, date: null },
      { done: false, flagged: false, date: null },
      { done: false, flagged: false, date: null },
      { done: false, flagged: false, date: null },
    ],
  },
  {
    id: 'tr-002',
    name: 'Marcus Lee',
    initials: 'ML',
    avatarColor: '#6366F1',
    startDate: 'Jun 2, 2026',
    status: 'Needs Review',
    progress: 35,
    milestoneStates: [
      { done: true,  flagged: false, date: 'Jun 2, 2026'  },
      { done: true,  flagged: false, date: 'Jun 3, 2026'  },
      { done: true,  flagged: false, date: 'Jun 5, 2026'  },
      { done: false, flagged: true,  date: null },
      { done: false, flagged: false, date: null },
      { done: false, flagged: false, date: null },
      { done: false, flagged: false, date: null },
      { done: false, flagged: false, date: null },
    ],
  },
]

function ProgressBar({ percent }) {
  return (
    <div style={s.progressTrack}>
      <div style={{ ...s.progressFill, width: `${percent}%` }} />
    </div>
  )
}

function TraineeCard({ trainee }) {
  const [expanded,     setExpanded]     = useState(false)
  const [noteOpen,     setNoteOpen]     = useState(false)
  const [noteDraft,    setNoteDraft]    = useState('')
  const [savedNote,    setSavedNote]    = useState('')

  const statusMeta = STATUS_META[trainee.status] || STATUS_META['Not Started']

  function saveNote() {
    if (!noteDraft.trim()) return
    setSavedNote(noteDraft.trim())
    setNoteDraft('')
    setNoteOpen(false)
  }

  return (
    <div style={s.card}>

      {/* ── Card header ── */}
      <div style={s.cardHeader}>
        <div style={{ ...s.avatar, backgroundColor: trainee.avatarColor }}>
          {trainee.initials}
        </div>
        <div style={s.headerInfo}>
          <div style={s.traineeName}>{trainee.name}</div>
          <div style={s.traineeMeta}>
            Trainer: You · Started {trainee.startDate}
          </div>
        </div>
        <div style={s.headerRight}>
          <span style={{ ...s.statusBadge, color: statusMeta.color, backgroundColor: statusMeta.bg }}>
            {trainee.status}
          </span>
          <div style={s.progressRow}>
            <ProgressBar percent={trainee.progress} />
            <span style={s.progressLabel}>{trainee.progress}%</span>
          </div>
        </div>
        <button
          onClick={() => setExpanded(e => !e)}
          style={s.expandBtn}
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
      </div>

      {/* ── Expanded: milestones + note ── */}
      {expanded && (
        <div style={s.expandedBody}>

          <div style={s.milestoneList}>
            {MILESTONES.map((label, i) => {
              const ms = trainee.milestoneStates[i]
              return (
                <div key={i} style={s.milestoneRow}>
                  <div style={{
                    ...s.checkIcon,
                    backgroundColor: ms.done ? '#0EA5E9' : ms.flagged ? 'rgba(99,102,241,0.15)' : '#F8F9FA',
                    border: ms.done ? 'none' : ms.flagged ? '2px solid #6366F1' : '2px solid #D4D0C8',
                  }}>
                    {ms.done && (
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#F8F9FA" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                    {ms.flagged && !ms.done && (
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                      </svg>
                    )}
                  </div>
                  <span style={{
                    ...s.milestoneLabel,
                    color: ms.done ? '#0F172A' : ms.flagged ? '#6366F1' : '#64748B',
                    textDecoration: ms.done ? 'none' : 'none',
                  }}>
                    {label}
                    {ms.flagged && !ms.done && (
                      <span style={s.needsReviewTag}>Needs Review</span>
                    )}
                  </span>
                  {ms.date && (
                    <span style={s.milestoneDate}>{ms.date}</span>
                  )}
                </div>
              )
            })}
          </div>

          {/* ── Note area ── */}
          <div style={s.noteSection}>
            {savedNote && (
              <div style={s.savedNote}>
                <span style={s.savedNoteLabel}>Your note</span>
                <p style={s.savedNoteText}>{savedNote}</p>
              </div>
            )}
            {noteOpen ? (
              <div style={s.noteComposer}>
                <textarea
                  value={noteDraft}
                  onChange={e => setNoteDraft(e.target.value)}
                  placeholder="Add a note about this trainee's progress…"
                  style={s.noteTextarea}
                  rows={3}
                  autoFocus
                />
                <div style={s.noteActions}>
                  <button onClick={saveNote} style={s.saveBtn}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
                  >
                    Save Note
                  </button>
                  <button onClick={() => { setNoteOpen(false); setNoteDraft('') }} style={s.cancelBtn}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#E2E8F0'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setNoteOpen(true)} style={s.addNoteBtn}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#E2E8F0'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
              >
                + {savedNote ? 'Edit Note' : 'Add Note'}
              </button>
            )}
          </div>

        </div>
      )}
    </div>
  )
}

export default function TraineeOverview() {
  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <h1 style={s.heading}>Trainee Overview</h1>
        <p style={s.subheading}>
          Monitor onboarding progress for agents currently in training.
        </p>
      </div>

      <div style={s.list}>
        {INITIAL_TRAINEES.map(t => (
          <TraineeCard key={t.id} trainee={t} />
        ))}
      </div>
    </div>
  )
}

const s = {
  page: { maxWidth: '800px', width: '100%' },

  pageHeader: { marginBottom: '28px' },

  heading: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px', fontWeight: '600', color: '#0F172A',
    letterSpacing: '-0.02em', marginBottom: '8px',
  },

  subheading: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#64748B', lineHeight: '1.5', margin: 0,
  },

  list: { display: 'flex', flexDirection: 'column', gap: '14px' },

  card: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    overflow: 'hidden',
  },

  cardHeader: {
    display: 'flex', alignItems: 'center', gap: '14px',
    padding: '18px 20px',
  },

  avatar: {
    width: '42px', height: '42px', borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'Playfair Display', serif", fontSize: '14px',
    fontWeight: '600', color: '#F8F9FA',
  },

  headerInfo: { flex: 1, minWidth: 0 },

  traineeName: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '15px',
    fontWeight: '600', color: '#0F172A', marginBottom: '3px',
  },

  traineeMeta: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8',
  },

  headerRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', minWidth: '160px' },

  statusBadge: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600',
    borderRadius: '20px', padding: '3px 10px', display: 'inline-block',
  },

  progressRow: { display: 'flex', alignItems: 'center', gap: '8px', width: '100%' },

  progressTrack: {
    flex: 1, height: '6px', backgroundColor: '#F1F5F9',
    borderRadius: '3px', overflow: 'hidden',
  },

  progressFill: {
    height: '100%', backgroundColor: '#6366F1',
    borderRadius: '3px', transition: 'width 400ms ease',
  },

  progressLabel: {
    fontFamily: "'DM Mono', monospace", fontSize: '11px',
    color: '#94A3B8', flexShrink: 0,
  },

  expandBtn: {
    width: '28px', height: '28px', border: 'none', background: 'none',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '6px', flexShrink: 0,
  },

  expandedBody: {
    borderTop: '1px solid #F1F5F9',
    padding: '16px 20px 20px',
  },

  milestoneList: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' },

  milestoneRow: {
    display: 'flex', alignItems: 'center', gap: '10px',
  },

  checkIcon: {
    width: '20px', height: '20px', borderRadius: '4px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background-color 150ms',
  },

  milestoneLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px',
    flex: 1, display: 'flex', alignItems: 'center', gap: '8px',
  },

  needsReviewTag: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700',
    color: '#6366F1', backgroundColor: 'rgba(99,102,241,0.12)',
    borderRadius: '4px', padding: '1px 6px', letterSpacing: '0.04em',
  },

  milestoneDate: {
    fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8', flexShrink: 0,
  },

  noteSection: { borderTop: '1px solid #F8F9FA', paddingTop: '14px' },

  savedNote: {
    backgroundColor: '#FAFAF8', border: '1px solid #F1F5F9',
    borderRadius: '8px', padding: '10px 12px', marginBottom: '10px',
  },

  savedNoteLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700',
    color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em',
    display: 'block', marginBottom: '4px',
  },

  savedNoteText: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px',
    color: '#0F172A', lineHeight: '1.5', margin: 0,
  },

  noteComposer: { display: 'flex', flexDirection: 'column', gap: '8px' },

  noteTextarea: {
    width: '100%', fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#0F172A', lineHeight: '1.6',
    border: '1px solid #E2E8F0', borderRadius: '8px',
    padding: '10px 12px', outline: 'none', resize: 'vertical',
    boxSizing: 'border-box', backgroundColor: '#FAFAF8', display: 'block',
  },

  noteActions: { display: 'flex', gap: '8px' },

  saveBtn: {
    height: '34px', padding: '0 16px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500',
    color: '#F8F9FA', backgroundColor: '#0F172A',
    border: 'none', borderRadius: '7px', cursor: 'pointer',
    transition: 'background-color 150ms ease',
  },

  cancelBtn: {
    height: '34px', padding: '0 14px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500',
    color: '#64748B', backgroundColor: '#F1F5F9',
    border: 'none', borderRadius: '7px', cursor: 'pointer',
    transition: 'background-color 150ms ease',
  },

  addNoteBtn: {
    height: '32px', padding: '0 14px',
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500',
    color: '#64748B', backgroundColor: '#F1F5F9',
    border: 'none', borderRadius: '7px', cursor: 'pointer',
    transition: 'background-color 150ms ease',
  },
}
