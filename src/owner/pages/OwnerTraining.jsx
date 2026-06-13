/**
 * OwnerTraining.jsx — Firm-wide Training & Mentorship overview for Sarah Mitchell.
 *
 * Sections:
 *   1. KPI bar  — 4 trainees, 19/32 milestones, 59% rate, 1 behind
 *   2. Trainer groups — Elli's team (Marcus, Diana) + Marcus's team (Terrence, Nina)
 *      Each trainee row is clickable → opens a right-side detail drawer
 *   3. Firm Milestone Template — show/edit the 8 standard milestones, add new ones
 *
 * Detail drawer (per trainee):
 *   • Full milestone checklist — owner can mark complete/incomplete directly
 *   • Coaching notes (editable)
 *   • Reassign trainer dropdown
 */

import { useState } from 'react'
import { IconCheck, IconChevronDown, IconX } from '../../components/icons'
import { ADMIN, TRAINING, AGENTS, OWNER } from '../../data/mockData'

const MILESTONES = TRAINING.milestones
const ACTIVE_AGENTS = AGENTS.filter(agent => !agent.reserved)

// Build trainer lookup
const TRAINER_MAP = {
  'u-owner': { id: 'u-owner', name: OWNER.name, initials: OWNER.initials, avatarColor: OWNER.avatarColor },
  'u-admin': { id: 'u-admin', name: ADMIN.name, initials: ADMIN.initials, avatarColor: ADMIN.avatarColor },
  ...Object.fromEntries(ACTIVE_AGENTS.map(a => [a.id, { id: a.id, name: a.name, initials: a.initials, avatarColor: a.avatarColor }])),
}

// Eligible trainers (owner + licensed agents)
const ELIGIBLE_TRAINERS = [
  { id: 'u-owner', name: 'Sarah Mitchell (Owner)' },
  { id: 'u-admin', name: 'Ari Costa (Admin)' },
  ...ACTIVE_AGENTS.map(a => ({ id: a.id, name: `${a.name} (Agent)` })),
]

// Trainer groups for display
const trainerIds = [...new Set(TRAINING.trainees.map(t => t.trainerId))]
const TRAINER_GROUPS = trainerIds.map(id => ({
  trainerId: id,
  trainees: TRAINING.trainees.filter(t => t.trainerId === id),
}))

// Firm-wide KPIs
const ALL_TRAINEES     = TRAINING.trainees
const TOTAL_MS         = ALL_TRAINEES.length * MILESTONES.length         // 32
const DONE_MS          = ALL_TRAINEES.reduce((acc, t) => acc + t.progress.filter(p => p.completed).length, 0)
const FIRM_PCT         = Math.round((DONE_MS / TOTAL_MS) * 100)
const BEHIND_COUNT     = ALL_TRAINEES.filter(t => t.status === 'Behind').length

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const TODAY = new Date('2026-06-08')

function daysUntil(dateStr) {
  if (!dateStr) return null
  return Math.ceil((new Date(dateStr) - TODAY) / 86400000)
}

// ─────────────────────────────────────────────────────────────────────────────
// ProgressBar
// ─────────────────────────────────────────────────────────────────────────────

function ProgressBar({ done, total, height = 5 }) {
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0
  const color = done === total ? '#0EA5E9' : pct >= 50 ? '#0EA5E9' : '#6366F1'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
      <div style={{ flex: 1, height: `${height}px`, backgroundColor: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: '3px', transition: 'width 500ms ease' }} />
      </div>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#64748B', flexShrink: 0, minWidth: '28px', textAlign: 'right' }}>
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
      fontSize: '11px', fontWeight: '700', letterSpacing: '0.04em', textTransform: 'uppercase',
      color: ok ? '#0EA5E9' : '#D0342C',
      backgroundColor: ok ? 'rgba(14,165,233,0.1)' : 'rgba(208,52,44,0.1)',
      borderRadius: '20px', padding: '3px 9px', flexShrink: 0,
    }}>
      {status}
    </span>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// DrawerMilestoneRow — simpler milestone row for the owner drawer
// ─────────────────────────────────────────────────────────────────────────────

function DrawerMilestoneRow({ ms, progressItem, isConfirmed, onToggle, noBorder }) {
  const isComplete = progressItem?.completed || isConfirmed
  const isPending  = progressItem?.traineeCompleted && !isComplete
  const dateStr    = progressItem?.date
  const days       = !isComplete ? daysUntil(dateStr) : null
  const overdue    = days !== null && days < 0
  const dueSoon    = days !== null && days >= 0 && days <= 14

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '12px 0',
      borderBottom: noBorder ? 'none' : '1px solid #F1F5F9',
      borderLeft: overdue && !isComplete ? '3px solid #D0342C' : '3px solid transparent',
      paddingLeft: overdue && !isComplete ? '9px' : '12px',
    }}>
      {/* Circle toggle */}
      <button
        style={{
          width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
          border: isComplete ? '2px solid #0EA5E9' : isPending ? '2px solid #6366F1' : overdue ? '2px solid #D0342C' : '2px solid #D1CFC7',
          backgroundColor: isComplete ? '#0EA5E9' : isPending ? 'rgba(99,102,241,0.15)' : 'transparent',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 200ms ease',
        }}
        onClick={onToggle}
      >
        {isComplete && (
          <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
            <path d="M1 4.5L4 7.5L10 1" stroke="#F8F9FA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '13px', fontWeight: isComplete ? '400' : '500',
            color: isComplete ? '#94A3B8' : '#0F172A',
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
          color: overdue && !isComplete ? '#D0342C' : '#94A3B8',
          marginTop: '1px',
        }}>
          {isComplete
            ? `Completed ${dateStr}`
            : isPending
            ? `Awaiting trainer confirmation · ${dateStr}`
            : overdue
            ? `Was due ${dateStr}`
            : `Due ${dateStr}`}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Detail Drawer
// ─────────────────────────────────────────────────────────────────────────────

function DetailDrawer({ trainee, onClose }) {
  const [confirmedIds, setConfirmedIds] = useState(new Set())
  const [unconfirmedIds, setUnconfirmedIds] = useState(new Set())
  const [notes,  setNotes]  = useState(trainee.coachingNotes || '')
  const [editingNotes, setEditingNotes] = useState(false)
  const [trainerId, setTrainerId] = useState(trainee.trainerId)

  const trainer = TRAINER_MAP[trainerId]

  const doneCount = trainee.progress.filter(p => {
    if (unconfirmedIds.has(p.milestoneId)) return false
    return p.completed || confirmedIds.has(p.milestoneId)
  }).length

  function toggleMilestone(ms) {
    const p = trainee.progress.find(pr => pr.milestoneId === ms.id)
    const alreadyDone = p?.completed || confirmedIds.has(ms.id)

    if (alreadyDone) {
      // Only un-confirm newly confirmed ones (don't change original data)
      if (confirmedIds.has(ms.id)) {
        setConfirmedIds(prev => { const n = new Set(prev); n.delete(ms.id); return n })
      } else {
        // Mark as "unconfirmed" (overrides the completed:true from data)
        setUnconfirmedIds(prev => new Set([...prev, ms.id]))
      }
    } else {
      // Remove from unconfirmed if present
      setUnconfirmedIds(prev => { const n = new Set(prev); n.delete(ms.id); return n })
      setConfirmedIds(prev => new Set([...prev, ms.id]))
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div style={s.backdrop} onClick={onClose} />

      {/* Drawer */}
      <div style={s.drawer}>
        {/* Header */}
        <div style={s.drawerHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ ...s.avatar, backgroundColor: trainee.avatarColor, width: '40px', height: '40px', fontSize: '13px' }}>
              {trainee.initials}
            </div>
            <div>
              <div style={s.drawerName}>{trainee.name}</div>
              <div style={s.drawerEmail}>{trainee.email}</div>
            </div>
          </div>
          <button style={s.closeBtn} onClick={onClose}><IconX size={12} color="#64748B" /></button>
        </div>

        <div style={s.drawerBody}>
          {/* Status + progress */}
          <div style={s.drawerSection}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <StatusBadge status={trainee.status} />
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#64748B' }}>
                Started {trainee.startDate}
              </span>
            </div>
            <ProgressBar done={doneCount} total={MILESTONES.length} height={6} />
          </div>

          {/* Reassign trainer */}
          <div style={s.drawerSection}>
            <div style={s.drawerLabel}>ASSIGNED TRAINER</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ ...s.avatar, backgroundColor: trainer?.avatarColor || '#94A3B8', width: '28px', height: '28px', fontSize: '10px' }}>
                {trainer?.initials}
              </div>
              <select
                value={trainerId}
                onChange={e => setTrainerId(e.target.value)}
                style={s.select}
              >
                {ELIGIBLE_TRAINERS.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Milestones */}
          <div style={s.drawerSection}>
            <div style={s.drawerLabel}>MILESTONES</div>
            <div style={s.drawerMsList}>
              {MILESTONES.map((ms, i) => {
                const p = trainee.progress.find(pr => pr.milestoneId === ms.id)
                const isConfirmed   = confirmedIds.has(ms.id) && !unconfirmedIds.has(ms.id)
                const isUnconfirmed = unconfirmedIds.has(ms.id)
                return (
                  <DrawerMilestoneRow
                    key={ms.id}
                    ms={ms}
                    progressItem={p}
                    isConfirmed={isConfirmed && !isUnconfirmed}
                    onToggle={() => toggleMilestone(ms)}
                    noBorder={i === MILESTONES.length - 1}
                  />
                )
              })}
            </div>
          </div>

          {/* Coaching notes */}
          <div style={s.drawerSection}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={s.drawerLabel}>PRIVATE COACHING NOTES</div>
              {editingNotes ? (
                <button style={s.saveBtn} onClick={() => setEditingNotes(false)}>Save</button>
              ) : (
                <button style={s.editBtn} onClick={() => setEditingNotes(true)}>Edit</button>
              )}
            </div>
            {editingNotes ? (
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                style={s.notesArea}
                rows={4}
                placeholder="Add private coaching notes…"
              />
            ) : (
              <p style={s.notesText}>{notes || 'No coaching notes yet.'}</p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MilestoneTemplateSection — Firm-wide template editor
// ─────────────────────────────────────────────────────────────────────────────

function MilestoneTemplateSection() {
  const [open, setOpen]           = useState(false)
  const [editing, setEditing]     = useState(false)
  const [milestones, setMilestones] = useState(MILESTONES.map(m => ({ ...m })))
  const [newTitle, setNewTitle]   = useState('')

  function updateTitle(id, val) {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, title: val } : m))
  }
  function updateDesc(id, val) {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, description: val } : m))
  }
  function addMilestone() {
    if (!newTitle.trim()) return
    setMilestones(prev => [...prev, { id: `ms-${Date.now()}`, title: newTitle.trim(), description: '' }])
    setNewTitle('')
  }

  return (
    <div style={s.templateCard}>
      <div
        style={s.templateHeader}
        onClick={() => setOpen(x => !x)}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FDFCFA'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#FFFFFF'}
      >
        <div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', color: '#0F172A' }}>
            Firm Milestone Template
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
            {milestones.length} standard milestones applied to all trainees
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {open && !editing && (
            <button
              style={s.editBtn}
              onClick={e => { e.stopPropagation(); setEditing(true) }}
            >
              Edit Template
            </button>
          )}
          {open && editing && (
            <button
              style={s.saveBtn}
              onClick={e => { e.stopPropagation(); setEditing(false) }}
            >
              Save Template
            </button>
          )}
          <div style={{
            color: '#C5C3BB', fontSize: '14px', userSelect: 'none',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 200ms ease',
          }}><IconChevronDown size={12} color="#C5C3BB" /></div>
        </div>
      </div>

      {open && (
        <div style={{ padding: '0 24px 20px' }}>
          {milestones.map((ms, i) => (
            <div key={ms.id} style={{
              display: 'flex', alignItems: 'flex-start', gap: '12px',
              padding: '12px 0', borderBottom: i < milestones.length - 1 ? '1px solid #F1F5F9' : 'none',
            }}>
              <div style={s.msNumber}>{i + 1}</div>
              {editing ? (
                <div style={{ flex: 1 }}>
                  <input
                    value={ms.title}
                    onChange={e => updateTitle(ms.id, e.target.value)}
                    style={s.templateInput}
                  />
                  <input
                    value={ms.description}
                    onChange={e => updateDesc(ms.id, e.target.value)}
                    style={{ ...s.templateInput, marginTop: '6px', fontSize: '12px', color: '#64748B' }}
                    placeholder="Description…"
                  />
                </div>
              ) : (
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A' }}>
                    {ms.title}
                  </div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
                    {ms.description}
                  </div>
                </div>
              )}
            </div>
          ))}

          {editing && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              <input
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addMilestone()}
                style={{ ...s.templateInput, flex: 1 }}
                placeholder="New milestone title…"
              />
              <button
                style={s.addMsBtn}
                onClick={addMilestone}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#6366F1'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#D4956D'}
              >
                + Add
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function OwnerTraining() {
  const [selectedTrainee, setSelectedTrainee] = useState(null)

  return (
    <div style={s.page}>

      {/* ── Page header ── */}
      <div style={s.pageHeader}>
        <h1 style={s.pageTitle}>Training & Mentorship</h1>
        <p style={s.pageSub}>Monitor trainee progress, manage assignments, and edit firm milestones.</p>
      </div>

      {/* ── KPI bar ── */}
      <div style={s.kpiBar}>
        {[
          { label: 'Trainees',         value: ALL_TRAINEES.length,  mono: true },
          { label: 'Milestones Done',  value: `${DONE_MS}/${TOTAL_MS}`, mono: true },
          { label: 'Firm Completion',  value: `${FIRM_PCT}%`, color: '#0EA5E9' },
          { label: 'Behind Schedule',  value: BEHIND_COUNT, color: BEHIND_COUNT > 0 ? '#D0342C' : '#0EA5E9' },
        ].map(kpi => (
          <div key={kpi.label} style={s.kpiCard}>
            <div style={{
              fontFamily: kpi.mono ? "'DM Mono', monospace" : "'DM Sans', sans-serif",
              fontSize: '24px', fontWeight: '700',
              color: kpi.color || '#0F172A', letterSpacing: '-0.02em',
            }}>
              {kpi.value}
            </div>
            <div style={s.kpiLabel}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* ── Trainer groups ── */}
      {TRAINER_GROUPS.map(group => {
        const trainer = TRAINER_MAP[group.trainerId]
        if (!trainer || group.trainees.length === 0) return null

        return (
          <div key={group.trainerId} style={s.groupCard}>
            {/* Group header */}
            <div style={s.groupHeader}>
              <div style={{ ...s.avatar, backgroundColor: trainer.avatarColor }}>
                {trainer.initials}
              </div>
              <div>
                <div style={s.groupTrainerName}>{trainer.name}</div>
                <div style={s.groupSub}>{group.trainees.length} trainee{group.trainees.length > 1 ? 's' : ''}</div>
              </div>
            </div>

            {/* Trainee rows */}
            <div>
              {group.trainees.map((trainee, i) => {
                const doneCount = trainee.progress.filter(p => p.completed).length
                const pendingCount = trainee.progress.filter(p => p.traineeCompleted && !p.completed).length
                const nextMs = MILESTONES.find(ms => {
                  const p = trainee.progress.find(pr => pr.milestoneId === ms.id)
                  return p && !p.completed
                })
                const nextP    = nextMs ? trainee.progress.find(pr => pr.milestoneId === nextMs.id) : null
                const nextDays = nextP ? daysUntil(nextP.date) : null
                const nextColor = nextDays === null ? '#94A3B8'
                                : nextDays < 0     ? '#D0342C'
                                : nextDays <= 14   ? '#6366F1'
                                :                    '#94A3B8'

                return (
                  <div
                    key={trainee.id}
                    style={{
                      ...s.traineeRow,
                      borderBottom: i < group.trainees.length - 1 ? '1px solid #F1F5F9' : 'none',
                    }}
                    onClick={() => setSelectedTrainee(trainee)}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FDFCFA'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    {/* Avatar + name */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '0 0 200px' }}>
                      <div style={{ ...s.avatar, backgroundColor: trainee.avatarColor }}>
                        {trainee.initials}
                      </div>
                      <div>
                        <div style={s.rowName}>{trainee.name}</div>
                        <div style={s.rowSub}>Since {trainee.startDate}</div>
                      </div>
                    </div>

                    {/* Status */}
                    <div style={{ flex: '0 0 110px' }}>
                      <StatusBadge status={trainee.status} />
                    </div>

                    {/* Progress bar */}
                    <div style={{ flex: '0 0 160px' }}>
                      <ProgressBar done={doneCount} total={MILESTONES.length} />
                    </div>

                    {/* Next milestone */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {nextMs ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={s.nextMsText}>{nextMs.title}</span>
                          {nextDays !== null && (
                            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: nextColor }}>
                              {nextDays < 0 ? `${Math.abs(nextDays)}d overdue` : `in ${nextDays}d`}
                            </span>
                          )}
                          {pendingCount > 0 && (
                            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#6366F1' }}>
                              · {pendingCount} awaiting confirmation
                            </span>
                          )}
                        </div>
                      ) : (
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0EA5E9', fontWeight: '500' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#0EA5E9" /> All complete</span>
                        </span>
                      )}
                    </div>

                    {/* Chevron */}
                    <div style={{ color: '#C5C3BB', fontSize: '13px', flexShrink: 0 }}>›</div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* ── Firm Milestone Template ── */}
      <MilestoneTemplateSection />

      {/* ── Detail Drawer ── */}
      {selectedTrainee && (
        <DetailDrawer
          trainee={selectedTrainee}
          onClose={() => setSelectedTrainee(null)}
        />
      )}

    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = {
  page:      { maxWidth: '960px' },

  pageHeader: { marginBottom: '28px' },
  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px', fontWeight: '600', color: '#0F172A',
    letterSpacing: '-0.02em', marginBottom: '6px',
  },
  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#64748B',
  },

  // KPI bar
  kpiBar: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '14px', marginBottom: '28px',
  },
  kpiCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '12px', padding: '18px 20px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  kpiLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#94A3B8', marginTop: '4px',
  },

  // Trainer group cards
  groupCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '14px', overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    marginBottom: '16px',
  },
  groupHeader: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '18px 20px',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: '#FDFCFA',
  },
  groupTrainerName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', fontWeight: '600', color: '#0F172A',
  },
  groupSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#94A3B8', marginTop: '2px',
  },

  // Trainee rows
  traineeRow: {
    display: 'flex', alignItems: 'center', gap: '20px',
    padding: '14px 20px', cursor: 'pointer',
    transition: 'background-color 100ms ease',
  },
  rowName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
  },
  rowSub: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8', marginTop: '1px',
  },
  nextMsText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#64748B',
  },

  // Template card
  templateCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '14px', overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    marginBottom: '16px',
  },
  templateHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 24px', cursor: 'pointer',
    backgroundColor: '#FFFFFF', transition: 'background-color 100ms ease',
  },
  msNumber: {
    width: '22px', height: '22px', borderRadius: '50%',
    backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', fontWeight: '600', color: '#64748B',
    flexShrink: 0,
  },
  templateInput: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#0F172A',
    backgroundColor: '#F8F9FA', border: '1px solid #E2E8F0',
    borderRadius: '6px', padding: '7px 10px', outline: 'none',
  },
  addMsBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600',
    color: '#F8F9FA', backgroundColor: '#D4956D',
    border: 'none', borderRadius: '6px',
    padding: '8px 14px', cursor: 'pointer',
    transition: 'background-color 150ms ease', whiteSpace: 'nowrap',
  },

  // Drawer
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 199,
    backgroundColor: 'rgba(15,23,42,0.35)',
    backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)',
  },
  drawer: {
    position: 'fixed', top: 0, right: 0, bottom: 0,
    width: '420px', zIndex: 200,
    backgroundColor: '#FFFFFF',
    boxShadow: '-4px 0 24px rgba(0,0,0,0.12)',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
  },
  drawerHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #E2E8F0',
    backgroundColor: '#FDFCFA', flexShrink: 0,
  },
  drawerName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', fontWeight: '600', color: '#0F172A',
  },
  drawerEmail: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8', marginTop: '2px',
  },
  closeBtn: {
    width: '28px', height: '28px', borderRadius: '50%',
    border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#64748B',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  drawerBody: {
    flex: 1, overflowY: 'auto', padding: '0',
  },
  drawerSection: {
    padding: '18px 24px',
    borderBottom: '1px solid #F1F5F9',
  },
  drawerLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700', letterSpacing: '0.1em',
    color: '#94A3B8', textTransform: 'uppercase',
    marginBottom: '10px', display: 'block',
  },
  drawerMsList: {
    // milestone rows inside drawer
  },

  select: {
    flex: 1, fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#0F172A',
    backgroundColor: '#F8F9FA', border: '1px solid #E2E8F0',
    borderRadius: '8px', padding: '8px 10px', outline: 'none', cursor: 'pointer',
  },

  // Shared
  avatar: {
    width: '36px', height: '36px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#F8F9FA',
    flexShrink: 0,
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
}
