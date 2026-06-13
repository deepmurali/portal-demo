/**
 * AgentTraining.jsx — Training & Mentorship for Marcus Webb (a-001)
 *
 * Two-tab layout:
 *   My Progress  — trainee view: own milestone checklist + trainer card
 *   My Team (2)  — senior trainer view: Terrence Obi + Nina Kowalski
 *
 * Two-step milestone completion:
 *   Trainee clicks "Request Completion" → milestone enters Awaiting state
 *   Trainer clicks "Confirm"            → milestone marked complete
 */

import { useState } from 'react'
import { IconCheck, IconChevronDown } from '../../components/icons'
import { TRAINING, AGENTS } from '../../data/mockData'

const TODAY      = new Date('2026-06-08')
const MY_ID      = 'a-001'
const MY_DATA    = TRAINING.trainees.find(t => t.id === MY_ID)
const TRAINER    = TRAINING.trainer     
const MILESTONES = TRAINING.milestones

// Marcus's trainees (trainerId === 'a-001')
const MY_TRAINEES = TRAINING.trainees.filter(t => t.trainerId === MY_ID)

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function daysUntil(dateStr) {
  if (!dateStr) return null
  return Math.ceil((new Date(dateStr) - TODAY) / 86400000)
}

// ─────────────────────────────────────────────────────────────────────────────
// ProgressBar
// ─────────────────────────────────────────────────────────────────────────────

function ProgressBar({ done, total, height = 5 }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const color = done === total ? '#0EA5E9' : pct >= 50 ? '#0EA5E9' : '#6366F1'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
      <div style={{
        flex: 1, height: `${height}px`,
        backgroundColor: '#E2E8F0', borderRadius: '3px', overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          backgroundColor: color, borderRadius: '3px',
          transition: 'width 500ms ease',
        }} />
      </div>
      <span style={{
        fontFamily: "'DM Mono', monospace", fontSize: '11px',
        color: '#64748B', flexShrink: 0, minWidth: '28px', textAlign: 'right',
      }}>
        {done}/{total}
      </span>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// StatusBadge
// ─────────────────────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const ok = status === 'On Track' || status === 'Complete'
  return (
    <span style={{
      fontFamily: "'DM Sans', sans-serif",
      fontSize: '11px', fontWeight: '700',
      letterSpacing: '0.04em', textTransform: 'uppercase',
      color: ok ? '#0EA5E9' : '#D0342C',
      backgroundColor: ok ? 'rgba(14,165,233,0.1)' : 'rgba(208,52,44,0.1)',
      borderRadius: '20px', padding: '3px 9px', flexShrink: 0,
    }}>
      {status}
    </span>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MilestoneRow — shared between trainee view and trainer view
// ─────────────────────────────────────────────────────────────────────────────

function MilestoneRow({ ms, progressItem, isPending, isConfirmed, viewerRole, onRequest, onConfirm, noBorder }) {
  const [expanded, setExpanded] = useState(false)

  const isComplete = progressItem?.completed || isConfirmed
  const dateStr    = progressItem?.date
  const days       = !isComplete ? daysUntil(dateStr) : null
  const overdue    = days !== null && days < 0
  const dueSoon    = days !== null && days >= 0 && days <= 14

  // Visual state for circle
  let circleStyle = {
    width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 200ms ease',
  }
  if (isComplete) {
    circleStyle = { ...circleStyle, backgroundColor: '#0EA5E9', border: '2px solid #0EA5E9' }
  } else if (isPending) {
    circleStyle = { ...circleStyle, backgroundColor: 'rgba(99,102,241,0.15)', border: '2px solid #6366F1' }
  } else if (overdue) {
    circleStyle = { ...circleStyle, backgroundColor: 'transparent', border: '2px solid #D0342C' }
  } else {
    circleStyle = { ...circleStyle, backgroundColor: 'transparent', border: '2px solid #D1CFC7' }
  }

  return (
    <div style={{
      borderLeft: overdue && !isComplete ? '3px solid #D0342C' : '3px solid transparent',
      borderBottom: noBorder ? 'none' : '1px solid #F1F5F9',
    }}>
      <div
        style={s.msMain}
        onClick={() => setExpanded(x => !x)}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FDFCFA'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        {/* Circle */}
        <div style={circleStyle}>
          {isComplete && (
            <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
              <path d="M1 4.5L4 7.5L10 1" stroke="#F8F9FA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
          {isPending && !isComplete && (
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#6366F1' }} />
          )}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
            <span style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '14px', fontWeight: isComplete ? '400' : '500',
              color: isComplete ? '#64748B' : '#0F172A',
            }}>
              {ms.title}
            </span>
            {overdue && !isComplete && (
              <span style={s.badgeRed}>OVERDUE</span>
            )}
            {dueSoon && !isComplete && !isPending && (
              <span style={s.badgeClay}>DUE SOON</span>
            )}
            {isPending && !isComplete && (
              <span style={s.badgeClay}>AWAITING CONFIRMATION</span>
            )}
          </div>
          <div style={{
            fontFamily: "'DM Mono', monospace", fontSize: '11px',
            color: overdue && !isComplete ? '#D0342C' : '#94A3B8', marginTop: '2px',
          }}>
            {isComplete
              ? `Completed ${dateStr}`
              : overdue
              ? `Was due ${dateStr}`
              : `Due ${dateStr}`}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
          {viewerRole === 'trainee' && !isComplete && !isPending && (
            <button
              style={s.requestBtn}
              onClick={onRequest}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(99,102,241,0.14)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(99,102,241,0.06)'}
            >
              Request Completion
            </button>
          )}
          {viewerRole === 'trainer' && isPending && !isComplete && (
            <button
              style={s.confirmBtn}
              onClick={onConfirm}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#256040'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0EA5E9'}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#F8F9FA" /> Confirm</span>
            </button>
          )}
          <div style={{
            color: '#C5C3BB', fontSize: '12px', userSelect: 'none',
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: 'transform 200ms ease',
          }}><IconChevronDown size={12} color="#C5C3BB" /></div>
        </div>
      </div>

      {expanded && (
        <div style={s.msExpand}>
          <p style={s.msDesc}>{ms.description}</p>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// TraineeCard — used in "My Team" senior view
// ─────────────────────────────────────────────────────────────────────────────

function TraineeCard({ trainee }) {
  const [open,         setOpen]         = useState(false)
  const [notes,        setNotes]        = useState(trainee.coachingNotes || '')
  const [editingNotes, setEditingNotes] = useState(false)
  const [pendingIds,   setPendingIds]   = useState(
    new Set(
      trainee.progress
        .filter(progress => progress.traineeCompleted && !progress.completed)
        .map(progress => progress.milestoneId)
    )
  )
  const [confirmedIds, setConfirmedIds] = useState(new Set())

  const doneCount = trainee.progress.filter(p =>
    p.completed || confirmedIds.has(p.milestoneId)
  ).length

  const nextMs = MILESTONES.find(ms => {
    const p = trainee.progress.find(pr => pr.milestoneId === ms.id)
    return p && !p.completed && !confirmedIds.has(ms.id)
  })

  const nextP     = nextMs ? trainee.progress.find(pr => pr.milestoneId === nextMs.id) : null
  const nextDays  = nextP  ? daysUntil(nextP.date) : null
  const nextColor = nextDays === null ? '#94A3B8'
                  : nextDays < 0     ? '#D0342C'
                  : nextDays <= 14   ? '#6366F1'
                  :                    '#64748B'

  return (
    <div style={s.traineeCard}>
      {/* Header row */}
      <div
        style={s.traineeHeader}
        onClick={() => setOpen(x => !x)}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FDFCFA'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#FFFFFF'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
          <div style={{ ...s.avatar, backgroundColor: trainee.avatarColor }}>
            {trainee.initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={s.traineeName}>{trainee.name}</div>
            <div style={s.traineeEmail}>{trainee.email}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
          <StatusBadge status={trainee.status} />
          <div style={{ width: '110px' }}>
            <ProgressBar done={doneCount} total={8} />
          </div>
          <div style={{
            color: '#C5C3BB', fontSize: '13px', userSelect: 'none',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 200ms ease',
          }}><IconChevronDown size={12} color="#C5C3BB" /></div>
        </div>
      </div>

      {/* Collapsed quick-info */}
      {!open && nextMs && (
        <div style={s.traineeQuick}>
          <span style={s.traineeQuickLabel}>Next milestone:</span>
          <span style={s.traineeQuickVal}>{nextMs.title}</span>
          {nextDays !== null && (
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: nextColor }}>
              {nextDays < 0 ? `${Math.abs(nextDays)}d overdue` : `in ${nextDays}d`}
            </span>
          )}
          {pendingIds.size > 0 && (
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#6366F1' }}>
              · {pendingIds.size} awaiting confirmation
            </span>
          )}
        </div>
      )}

      {/* Expanded */}
      {open && (
        <div style={s.traineeExpand}>
          {/* Milestones */}
          <div style={s.expandSection}>
            <span style={s.sectionLabel}>MILESTONES</span>
            <div style={s.innerMsList}>
              {MILESTONES.map((ms, i) => {
                const p = trainee.progress.find(pr => pr.milestoneId === ms.id)
                return (
                  <MilestoneRow
                    key={ms.id}
                    ms={ms}
                    progressItem={p}
                    isPending={pendingIds.has(ms.id)}
                    isConfirmed={confirmedIds.has(ms.id)}
                    viewerRole="trainer"
                    noBorder={i === MILESTONES.length - 1}
                    onConfirm={() => {
                      setConfirmedIds(prev => new Set([...prev, ms.id]))
                      setPendingIds(prev => { const n = new Set(prev); n.delete(ms.id); return n })
                    }}
                  />
                )
              })}
            </div>
          </div>

          {/* Coaching notes */}
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={s.sectionLabel}>PRIVATE COACHING NOTES</span>
              {editingNotes ? (
                <button style={s.saveBtn} onClick={() => setEditingNotes(false)}>Save Notes</button>
              ) : (
                <button style={s.editBtn} onClick={() => setEditingNotes(true)}>Edit</button>
              )}
            </div>
            {editingNotes ? (
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                style={s.notesArea}
                rows={3}
                placeholder="Add private coaching notes for this trainee…"
              />
            ) : (
              <p style={s.notesText}>{notes || 'No coaching notes yet. Click Edit to add.'}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function AgentTraining({ onNavigate }) {
  const [activeTab,    setActiveTab]    = useState('progress')
  const [myPendingIds, setMyPendingIds] = useState(
    new Set(
      MY_DATA.progress
        .filter(progress => progress.traineeCompleted && !progress.completed)
        .map(progress => progress.milestoneId)
    )
  )

  const completedCount = MY_DATA.progress.filter(p => p.completed).length
  const pct = Math.round((completedCount / MILESTONES.length) * 100)

  return (
    <div style={s.page}>

      {/* ── Page header ── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Training & Mentorship</h1>
          <p style={s.pageSub}>Track your milestones and develop your trainees.</p>
        </div>
      </div>

      {/* ── Tab bar ── */}
      <div style={s.tabBar}>
        {[
          { id: 'progress', label: 'My Progress' },
          { id: 'team',     label: `My Team (${MY_TRAINEES.length})` },
        ].map(t => (
          <button
            key={t.id}
            style={{ ...s.tab, ...(activeTab === t.id ? s.tabActive : {}) }}
            onClick={() => setActiveTab(t.id)}
            onMouseEnter={e => { if (activeTab !== t.id) e.currentTarget.style.color = '#0F172A' }}
            onMouseLeave={e => { if (activeTab !== t.id) e.currentTarget.style.color = '#64748B' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════
          MY PROGRESS TAB
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'progress' && (
        <div style={s.tabContent}>

          {/* Trainer card */}
          <div style={s.trainerCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
              <div style={{ ...s.avatar, width: '46px', height: '46px', backgroundColor: '#6366F1', fontSize: '14px', flexShrink: 0 }}>
                {TRAINER.initials}
              </div>
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', color: '#0F172A' }}>
                  {TRAINER.name}
                </div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#64748B', marginTop: '1px' }}>
                  {TRAINER.role}
                </div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8', marginTop: '3px' }}>
                  {TRAINER.email} · {TRAINER.phone}
                </div>
              </div>
            </div>
            <button
              style={s.msgBtn}
              onClick={() => onNavigate && onNavigate('messages')}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#111110'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
            >
              Message Trainer
            </button>
          </div>

          {/* Progress summary */}
          <div style={s.progressCard}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A' }}>
                Overall Progress
              </span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '15px', fontWeight: '700', color: '#0EA5E9' }}>
                {pct}%
              </span>
            </div>
            <ProgressBar done={completedCount} total={MILESTONES.length} height={7} />
            <div style={{ display: 'flex', gap: '20px', marginTop: '12px' }}>
              <span style={s.statChip}>
                <span style={{ color: '#0EA5E9', fontWeight: '600' }}>{completedCount}</span> complete
              </span>
              <span style={s.statChip}>
                <span style={{ color: '#6366F1', fontWeight: '600' }}>{MILESTONES.length - completedCount}</span> remaining
              </span>
              <span style={s.statChip}>
                Started <span style={{ color: '#0F172A', fontWeight: '500' }}>{MY_DATA.startDate}</span>
              </span>
            </div>
          </div>

          {/* Milestone list */}
          <div style={s.milestoneCard}>
            {MILESTONES.map((ms, i) => {
              const p = MY_DATA.progress.find(pr => pr.milestoneId === ms.id)
              return (
                <MilestoneRow
                  key={ms.id}
                  ms={ms}
                  progressItem={p}
                  isPending={myPendingIds.has(ms.id)}
                  isConfirmed={false}
                  viewerRole="trainee"
                  noBorder={i === MILESTONES.length - 1}
                  onRequest={() => setMyPendingIds(prev => new Set([...prev, ms.id]))}
                />
              )
            })}
          </div>

          <p style={s.hint}>
            Click "Request Completion" on a milestone to notify your trainer for confirmation.
          </p>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          MY TEAM TAB
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'team' && (
        <div style={s.tabContent}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
            You are the assigned trainer for {MY_TRAINEES.length} agents. Review milestone progress, confirm completions, and add private coaching notes.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {MY_TRAINEES.map(t => <TraineeCard key={t.id} trainee={t} />)}
          </div>

          <p style={s.hint}>
            Milestones marked "Awaiting Confirmation" have been requested by the trainee and are waiting for your approval.
          </p>
        </div>
      )}

    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '840px' },

  pageHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '28px',
  },
  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px', fontWeight: '600', color: '#0F172A',
    letterSpacing: '-0.02em', marginBottom: '6px',
  },
  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#64748B',
  },

  tabBar: {
    display: 'flex', borderBottom: '2px solid #E2E8F0',
    marginBottom: '28px',
  },
  tab: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#64748B',
    padding: '10px 20px', border: 'none', backgroundColor: 'transparent',
    cursor: 'pointer', borderBottom: '2px solid transparent',
    marginBottom: '-2px', transition: 'color 150ms ease',
  },
  tabActive: {
    color: '#6366F1',
    borderBottomColor: '#6366F1',
  },

  tabContent: {
    display: 'flex', flexDirection: 'column',
  },

  trainerCard: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px',
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '12px', padding: '20px 24px', marginBottom: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },

  progressCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '12px', padding: '20px 24px', marginBottom: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },

  statChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#64748B',
  },

  milestoneCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '12px', overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    marginBottom: '14px',
  },

  msMain: {
    display: 'flex', alignItems: 'center', gap: '14px',
    padding: '14px 20px', cursor: 'pointer',
    transition: 'background-color 100ms ease',
  },
  msExpand: {
    padding: '0 20px 14px 56px',
  },
  msDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#64748B', lineHeight: '1.5', margin: 0,
  },

  badgeRed: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700', letterSpacing: '0.04em',
    color: '#D0342C', backgroundColor: 'rgba(208,52,44,0.1)',
    borderRadius: '4px', padding: '2px 6px',
  },
  badgeClay: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700', letterSpacing: '0.04em',
    color: '#6366F1', backgroundColor: 'rgba(99,102,241,0.1)',
    borderRadius: '4px', padding: '2px 6px',
  },

  requestBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500',
    color: '#6366F1', border: '1px solid rgba(99,102,241,0.35)',
    backgroundColor: 'rgba(99,102,241,0.06)',
    borderRadius: '6px', padding: '5px 10px',
    cursor: 'pointer', transition: 'background-color 150ms ease', whiteSpace: 'nowrap',
  },
  confirmBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600',
    color: '#F8F9FA', backgroundColor: '#0EA5E9',
    border: 'none', borderRadius: '6px', padding: '5px 10px',
    cursor: 'pointer', transition: 'background-color 150ms ease', whiteSpace: 'nowrap',
  },
  msgBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500',
    color: '#F8F9FA', backgroundColor: '#0F172A',
    border: 'none', borderRadius: '8px', padding: '9px 16px',
    cursor: 'pointer', transition: 'background-color 150ms ease', whiteSpace: 'nowrap',
  },

  hint: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#94A3B8',
    textAlign: 'center', padding: '8px 0 4px',
    lineHeight: '1.5',
  },

  // Trainee card (My Team)
  traineeCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '12px', overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  traineeHeader: {
    display: 'flex', alignItems: 'center', gap: '16px',
    padding: '16px 20px', cursor: 'pointer',
    backgroundColor: '#FFFFFF', transition: 'background-color 100ms ease',
  },
  traineeName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', fontWeight: '500', color: '#0F172A',
  },
  traineeEmail: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8', marginTop: '2px',
  },
  traineeQuick: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '0 20px 14px 70px', flexWrap: 'wrap',
  },
  traineeQuickLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#94A3B8',
  },
  traineeQuickVal: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#0F172A',
  },
  traineeExpand: {
    borderTop: '1px solid #F1F5F9',
  },
  expandSection: {
    padding: '16px 20px 0',
  },
  innerMsList: {
    border: '1px solid #E2E8F0', borderRadius: '8px',
    overflow: 'hidden', marginTop: '8px',
    marginBottom: '4px',
  },

  sectionLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700', letterSpacing: '0.1em',
    color: '#94A3B8', textTransform: 'uppercase',
    display: 'block',
  },

  editBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#64748B',
    border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF',
    borderRadius: '6px', padding: '4px 10px', cursor: 'pointer',
  },
  saveBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#F8F9FA',
    backgroundColor: '#0EA5E9', border: 'none',
    borderRadius: '6px', padding: '4px 10px', cursor: 'pointer',
  },
  notesArea: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#0F172A',
    backgroundColor: '#F8F9FA', border: '1px solid #E2E8F0',
    borderRadius: '8px', padding: '10px 12px',
    resize: 'vertical', outline: 'none', lineHeight: '1.5',
  },
  notesText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#64748B',
    lineHeight: '1.6', margin: 0,
    backgroundColor: '#F8F9FA', borderRadius: '8px',
    padding: '12px 14px', border: '1px solid #F1F5F9',
  },

  avatar: {
    width: '36px', height: '36px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#F8F9FA',
    flexShrink: 0,
  },
}
