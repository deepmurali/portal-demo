import { useMemo, useState } from 'react'
import { IconCheck, IconX } from '../../components/icons'
import { ADMIN, AGENTS, TRAINER, TRAINING } from '../../data/mockData'

const TODAY = new Date('2026-06-08')
const ACTIVE_AGENTS = AGENTS.filter(agent => !agent.reserved)

function cloneTrainees() {
  return TRAINING.trainees.map(trainee => ({
    ...trainee,
    progress: trainee.progress.map(progress => ({ ...progress })),
  }))
}

function trainerProfiles() {
  return {
    [TRAINER.id]: { id: TRAINER.id, name: TRAINER.name, initials: TRAINER.initials, avatarColor: TRAINER.avatarColor },
    [ADMIN.id]: { id: ADMIN.id, name: ADMIN.name, initials: ADMIN.initials, avatarColor: ADMIN.avatarColor },
    ...Object.fromEntries(ACTIVE_AGENTS.map(agent => [agent.id, { id: agent.id, name: agent.name, initials: agent.initials, avatarColor: agent.avatarColor }])),
  }
}

function statusTone(status) {
  if (status === 'Behind') return { color: '#D0342C', bg: 'rgba(208,52,44,0.1)' }
  if (status === 'Complete') return { color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)' }
  return { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)' }
}

function deriveStatus(progress) {
  if (progress.every(item => item.completed)) return 'Complete'
  const hasOverdueIncomplete = progress.some(item => !item.completed && new Date(item.date) < TODAY && !item.traineeCompleted)
  if (hasOverdueIncomplete) return 'Behind'
  return 'On Track'
}

function ProgressBar({ done, total }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  return (
    <div style={styles.progressWrap}>
      <div style={styles.progressTrack}>
        <div style={{ ...styles.progressFill, width: `${pct}%` }} />
      </div>
      <span style={styles.progressMeta}>{done}/{total}</span>
    </div>
  )
}

function DetailDrawer({ trainee, milestones, trainers, onClose, onToggleTrainee, onToggleTrainer, onReassignTrainer }) {
  const doneCount = trainee.progress.filter(progress => progress.completed).length

  return (
    <>
      <div style={drawerStyles.backdrop} onClick={onClose} />
      <div style={drawerStyles.drawer}>
        <div style={drawerStyles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ ...drawerStyles.avatar, backgroundColor: trainee.avatarColor }}>{trainee.initials}</div>
            <div>
              <div style={drawerStyles.name}>{trainee.name}</div>
              <div style={drawerStyles.sub}>{trainee.email}</div>
            </div>
          </div>
          <button type="button" style={drawerStyles.closeButton} onClick={onClose}><IconX size={12} color="#64748B" /></button>
        </div>

        <div style={drawerStyles.body}>
          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Progress</div>
            <ProgressBar done={doneCount} total={milestones.length} />
          </div>

          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Assigned Trainer</div>
            <select
              value={trainee.trainerId}
              onChange={event => onReassignTrainer(event.target.value)}
              style={drawerStyles.select}
            >
              {Object.values(trainers).map(trainer => (
                <option key={trainer.id} value={trainer.id}>{trainer.name}</option>
              ))}
            </select>
          </div>

          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Milestones</div>
            <div style={drawerStyles.table}>
              <div style={drawerStyles.tableHead}>
                <div>Milestone</div>
                <div>Trainee</div>
                <div>Trainer / Ari</div>
              </div>
              {milestones.map((milestone, index) => {
                const progress = trainee.progress.find(item => item.milestoneId === milestone.id)
                return (
                  <div
                    key={milestone.id}
                    style={{
                      ...drawerStyles.tableRow,
                      borderBottom: index === milestones.length - 1 ? 'none' : '1px solid #F1F5F9',
                    }}
                  >
                    <div>
                      <div style={drawerStyles.milestoneTitle}>{milestone.title}</div>
                      <div style={drawerStyles.milestoneSub}>{milestone.description}</div>
                      <div style={drawerStyles.milestoneDate}>
                        {progress?.completed
                          ? `Confirmed ${progress.date}`
                          : progress?.traineeCompleted
                          ? `Awaiting trainer · ${progress.date}`
                          : `Due ${progress?.date}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      style={{ ...drawerStyles.toggle, ...(progress?.traineeCompleted ? drawerStyles.toggleOn : {}) }}
                      onClick={() => onToggleTrainee(milestone.id)}
                    >
                      {progress?.traineeCompleted ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#F8F9FA" /> Done</span> : 'Mark Done'}
                    </button>
                    <button
                      type="button"
                      style={{ ...drawerStyles.toggle, ...(progress?.completed ? drawerStyles.toggleOn : drawerStyles.toggleSecondary) }}
                      onClick={() => onToggleTrainer(milestone.id)}
                    >
                      {progress?.completed ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#F8F9FA" /> Confirmed</span> : 'Confirm'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

const drawerStyles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15,23,42,0.28)',
    zIndex: 300,
    backdropFilter: 'blur(2px)',
  },
  drawer: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: '520px',
    backgroundColor: '#FFFFFF',
    boxShadow: '-8px 0 40px rgba(0,0,0,0.12)',
    zIndex: 301,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    backgroundColor: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #F1F5F9',
  },
  avatar: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '700',
    color: '#F8F9FA',
  },
  name: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px',
    fontWeight: '600',
    color: '#0F172A',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    marginTop: '2px',
  },
  closeButton: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#F8F9FA',
    color: '#64748B',
    cursor: 'pointer',
  },
  body: {
    padding: '20px 24px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '22px',
  },
  section: {},
  sectionTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '10px',
  },
  select: {
    width: '100%',
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FAFAF8',
    padding: '0 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    outline: 'none',
  },
  table: {
    border: '1px solid #F1F5F9',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  tableHead: {
    display: 'grid',
    gridTemplateColumns: '1fr 108px 120px',
    gap: '12px',
    padding: '10px 14px',
    backgroundColor: '#FAFAF8',
    borderBottom: '1px solid #F1F5F9',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 108px 120px',
    gap: '12px',
    padding: '14px',
    alignItems: 'center',
  },
  milestoneTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '3px',
  },
  milestoneSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.45',
    marginBottom: '4px',
  },
  milestoneDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#94A3B8',
  },
  toggle: {
    border: '1px solid #E2E8F0',
    borderRadius: '999px',
    backgroundColor: '#F8F9FA',
    color: '#64748B',
    padding: '7px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  toggleOn: {
    backgroundColor: 'rgba(14,165,233,0.12)',
    borderColor: 'rgba(14,165,233,0.18)',
    color: '#0EA5E9',
  },
  toggleSecondary: {
    backgroundColor: '#FFFFFF',
  },
}

export default function AdminTraining({ onImportClick }) {
  const [milestones, setMilestones] = useState(TRAINING.milestones.map(milestone => ({ ...milestone })))
  const [trainees, setTrainees] = useState(cloneTrainees())
  const [selectedId, setSelectedId] = useState(null)
  const [editingTemplate, setEditingTemplate] = useState(false)
  const [newMilestone, setNewMilestone] = useState({ title: '', description: '', defaultDueDays: 105 })

  const trainers = useMemo(() => trainerProfiles(), [])
  const selectedTrainee = trainees.find(trainee => trainee.id === selectedId) || null
  const trainerIds = [...new Set(trainees.map(trainee => trainee.trainerId))]
  const groups = trainerIds.map(trainerId => ({
    trainerId,
    trainees: trainees.filter(trainee => trainee.trainerId === trainerId),
  }))
  const awaitingConfirmations = trainees.reduce(
    (count, trainee) => count + trainee.progress.filter(progress => progress.traineeCompleted && !progress.completed).length,
    0,
  )

  function updateTrainee(traineeId, updater) {
    setTrainees(prev => prev.map(trainee => (
      trainee.id === traineeId
        ? (() => {
            const updated = updater(trainee)
            return {
              ...updated,
              status: deriveStatus(updated.progress),
            }
          })()
        : trainee
    )))
  }

  function toggleTraineeCheckbox(traineeId, milestoneId) {
    updateTrainee(traineeId, trainee => ({
      ...trainee,
      progress: trainee.progress.map(progress => {
        if (progress.milestoneId !== milestoneId) return progress
        const next = !progress.traineeCompleted
        return {
          ...progress,
          traineeCompleted: next,
          completed: next ? progress.completed : false,
        }
      }),
    }))
  }

  function toggleTrainerCheckbox(traineeId, milestoneId) {
    updateTrainee(traineeId, trainee => ({
      ...trainee,
      progress: trainee.progress.map(progress => {
        if (progress.milestoneId !== milestoneId) return progress
        const next = !progress.completed
        return {
          ...progress,
          traineeCompleted: next ? true : progress.traineeCompleted,
          completed: next,
        }
      }),
    }))
  }

  function reassignTrainer(traineeId, trainerId) {
    updateTrainee(traineeId, trainee => ({
      ...trainee,
      trainerId,
    }))
  }

  function addMilestone() {
    if (!newMilestone.title.trim()) return
    const milestoneId = `ms-${Date.now()}`
    const created = {
      id: milestoneId,
      title: newMilestone.title.trim(),
      description: newMilestone.description.trim(),
      defaultDueDays: Number(newMilestone.defaultDueDays) || 105,
    }

    setMilestones(prev => [...prev, created])
    setTrainees(prev => prev.map(trainee => ({
      ...trainee,
      progress: [
        ...trainee.progress,
        {
          milestoneId,
          completed: false,
          traineeCompleted: false,
          date: trainee.progress[trainee.progress.length - 1]?.date || 'Jul 1, 2026',
        },
      ],
      status: deriveStatus([
        ...trainee.progress,
        {
          milestoneId,
          completed: false,
          traineeCompleted: false,
          date: trainee.progress[trainee.progress.length - 1]?.date || 'Jul 1, 2026',
        },
      ]),
    })))
    setNewMilestone({ title: '', description: '', defaultDueDays: 105 })
  }

  function updateMilestone(id, field, value) {
    setMilestones(prev => prev.map(milestone => milestone.id === id ? { ...milestone, [field]: field === 'defaultDueDays' ? Number(value) : value } : milestone))
  }

  function removeMilestone(id) {
    setMilestones(prev => prev.filter(milestone => milestone.id !== id))
    setTrainees(prev => prev.map(trainee => {
      const progress = trainee.progress.filter(item => item.milestoneId !== id)
      return {
        ...trainee,
        progress,
        status: deriveStatus(progress),
      }
    }))
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Training</h1>
          <p style={styles.sub}>Manage all trainer groups, milestone confirmations, and the firm onboarding template.</p>
        </div>
        <div style={styles.headerActions}>
          <button type="button" style={styles.secondaryButton} onClick={onImportClick}>Import Data</button>
          <button type="button" style={styles.primaryButton} onClick={() => setEditingTemplate(open => !open)}>
            {editingTemplate ? 'Done Editing' : 'Edit Template'}
          </button>
        </div>
      </div>

      <div style={styles.kpiGrid}>
        {[
          { label: 'Trainees', value: trainees.length },
          { label: 'Behind', value: trainees.filter(trainee => trainee.status === 'Behind').length, color: '#D0342C' },
          { label: 'Awaiting Confirmation', value: awaitingConfirmations, color: '#6366F1' },
          { label: 'Milestones in Template', value: milestones.length, color: '#0EA5E9' },
        ].map(item => (
          <div key={item.label} style={styles.kpiCard}>
            <div style={{ ...styles.kpiValue, color: item.color || '#0F172A' }}>{item.value}</div>
            <div style={styles.kpiLabel}>{item.label}</div>
          </div>
        ))}
      </div>

      {groups.map(group => {
        const trainer = trainers[group.trainerId]
        if (!trainer) return null

        return (
          <div key={group.trainerId} style={styles.groupCard}>
            <div style={styles.groupHeader}>
              <div style={{ ...styles.avatar, backgroundColor: trainer.avatarColor }}>{trainer.initials}</div>
              <div>
                <div style={styles.groupTitle}>{trainer.name}</div>
                <div style={styles.groupSub}>{group.trainees.length} trainee{group.trainees.length === 1 ? '' : 's'}</div>
              </div>
            </div>

            <div>
              {group.trainees.map((trainee, index) => {
                const state = statusTone(trainee.status)
                const completed = trainee.progress.filter(progress => progress.completed).length
                const pending = trainee.progress.filter(progress => progress.traineeCompleted && !progress.completed).length

                return (
                  <button
                    key={trainee.id}
                    type="button"
                    style={{
                      ...styles.traineeRow,
                      borderBottom: index === group.trainees.length - 1 ? 'none' : '1px solid #F1F5F9',
                    }}
                    onClick={() => setSelectedId(trainee.id)}
                  >
                    <div style={styles.traineeIdentity}>
                      <div style={{ ...styles.avatar, backgroundColor: trainee.avatarColor }}>{trainee.initials}</div>
                      <div>
                        <div style={styles.traineeName}>{trainee.name}</div>
                        <div style={styles.traineeSub}>{trainee.email}</div>
                      </div>
                    </div>
                    <div style={styles.traineeProgress}>
                      <ProgressBar done={completed} total={milestones.length} />
                    </div>
                    <div>
                      <span style={{ ...styles.statusChip, color: state.color, backgroundColor: state.bg }}>
                        {trainee.status}
                      </span>
                      {pending > 0 && <div style={styles.pendingLabel}>{pending} awaiting sign-off</div>}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      <div style={styles.templateCard}>
        <div style={styles.templateHeader}>
          <div>
            <div style={styles.templateTitle}>Firm Milestone Template</div>
            <div style={styles.templateSub}>Edit, add, or remove the onboarding steps shared by all trainees.</div>
          </div>
        </div>

        <div>
          {milestones.map((milestone, index) => (
            <div
              key={milestone.id}
              style={{
                ...styles.templateRow,
                borderBottom: index === milestones.length - 1 ? 'none' : '1px solid #F1F5F9',
              }}
            >
              {editingTemplate ? (
                <>
                  <input
                    value={milestone.title}
                    onChange={event => updateMilestone(milestone.id, 'title', event.target.value)}
                    style={styles.templateInput}
                  />
                  <input
                    value={milestone.description}
                    onChange={event => updateMilestone(milestone.id, 'description', event.target.value)}
                    style={styles.templateInput}
                  />
                  <input
                    value={milestone.defaultDueDays}
                    onChange={event => updateMilestone(milestone.id, 'defaultDueDays', event.target.value)}
                    style={{ ...styles.templateInput, maxWidth: '110px' }}
                  />
                  <button type="button" style={styles.removeButton} onClick={() => removeMilestone(milestone.id)}>Remove</button>
                </>
              ) : (
                <>
                  <div style={styles.templateCell}>
                    <div style={styles.templateRowTitle}>{milestone.title}</div>
                    <div style={styles.templateRowSub}>{milestone.description}</div>
                  </div>
                  <div style={styles.templateDue}>{milestone.defaultDueDays} days</div>
                </>
              )}
            </div>
          ))}
        </div>

        {editingTemplate && (
          <div style={styles.addRow}>
            <input
              value={newMilestone.title}
              onChange={event => setNewMilestone(prev => ({ ...prev, title: event.target.value }))}
              style={styles.templateInput}
              placeholder="New milestone title"
            />
            <input
              value={newMilestone.description}
              onChange={event => setNewMilestone(prev => ({ ...prev, description: event.target.value }))}
              style={styles.templateInput}
              placeholder="Description"
            />
            <input
              value={newMilestone.defaultDueDays}
              onChange={event => setNewMilestone(prev => ({ ...prev, defaultDueDays: event.target.value }))}
              style={{ ...styles.templateInput, maxWidth: '110px' }}
              placeholder="Due days"
            />
            <button type="button" style={styles.addButton} onClick={addMilestone}>Add</button>
          </div>
        )}
      </div>

      {selectedTrainee && (
        <DetailDrawer
          trainee={selectedTrainee}
          milestones={milestones}
          trainers={trainers}
          onClose={() => setSelectedId(null)}
          onToggleTrainee={milestoneId => toggleTraineeCheckbox(selectedTrainee.id, milestoneId)}
          onToggleTrainer={milestoneId => toggleTrainerCheckbox(selectedTrainee.id, milestoneId)}
          onReassignTrainer={trainerId => reassignTrainer(selectedTrainee.id, trainerId)}
        />
      )}
    </div>
  )
}

const styles = {
  page: { maxWidth: '1180px', width: '100%' },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '20px',
  },
  headerActions: {
    display: 'flex',
    gap: '10px',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '28px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.02em',
    marginBottom: '6px',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#64748B',
  },
  primaryButton: {
    border: 'none',
    borderRadius: '10px',
    backgroundColor: '#0F172A',
    color: '#F8F9FA',
    padding: '10px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  secondaryButton: {
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    padding: '10px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '14px',
    marginBottom: '18px',
  },
  kpiCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    padding: '16px 18px',
  },
  kpiValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '24px',
    fontWeight: '600',
    marginBottom: '6px',
  },
  kpiLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    marginBottom: '16px',
    overflow: 'hidden',
  },
  groupHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 18px',
    borderBottom: '1px solid #F1F5F9',
  },
  avatar: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#F8F9FA',
    flexShrink: 0,
  },
  groupTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#0F172A',
  },
  groupSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#94A3B8',
    marginTop: '2px',
  },
  traineeRow: {
    width: '100%',
    display: 'grid',
    gridTemplateColumns: '280px 1fr 180px',
    gap: '16px',
    padding: '14px 18px',
    alignItems: 'center',
    border: 'none',
    backgroundColor: '#FFFFFF',
    cursor: 'pointer',
    textAlign: 'left',
  },
  traineeIdentity: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  traineeName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '2px',
  },
  traineeSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
  },
  traineeProgress: {
    minWidth: 0,
  },
  statusChip: {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '999px',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
  },
  pendingLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#6366F1',
    marginTop: '6px',
  },
  progressWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
  },
  progressTrack: {
    flex: 1,
    height: '6px',
    borderRadius: '999px',
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '999px',
    backgroundColor: '#0EA5E9',
  },
  progressMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#64748B',
    minWidth: '32px',
    textAlign: 'right',
  },
  templateCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    overflow: 'hidden',
    marginTop: '18px',
  },
  templateHeader: {
    padding: '16px 18px',
    borderBottom: '1px solid #F1F5F9',
  },
  templateTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: '4px',
  },
  templateSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
  },
  templateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
  },
  templateCell: { flex: 1 },
  templateRowTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '3px',
  },
  templateRowSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
  },
  templateDue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#64748B',
    marginLeft: 'auto',
  },
  templateInput: {
    flex: 1,
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FAFAF8',
    padding: '0 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    outline: 'none',
  },
  removeButton: {
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#FEF2F0',
    color: '#D0342C',
    padding: '8px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  addRow: {
    display: 'flex',
    gap: '12px',
    padding: '18px',
    borderTop: '1px solid #F1F5F9',
  },
  addButton: {
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#0EA5E9',
    color: '#F8F9FA',
    padding: '0 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}
