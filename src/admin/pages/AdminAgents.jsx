import { useMemo, useState } from 'react'
import { IconCheck, IconCircle, IconMinusCircle, IconX } from '../../components/icons'
import { ADMIN, AGENTS, TRAINER, TRAINING, clientsByAgent, leadsByAgent, policiesByClient, tasksByAgent } from '../../data/mockData'

function trainerName(trainerId) {
  if (trainerId === TRAINER.id) return TRAINER.name
  if (trainerId === ADMIN.id) return ADMIN.name
  return AGENTS.find(agent => agent.id === trainerId)?.name || '—'
}

function trainingMap() {
  return Object.fromEntries(
    TRAINING.trainees.map(trainee => [
      trainee.id,
      {
        completed: trainee.progress.filter(progress => progress.completed).length,
        total: trainee.progress.length,
        status: trainee.status,
      },
    ]),
  )
}

function statusTone(status) {
  if (status === 'Behind') return { color: '#D0342C', bg: 'rgba(208,52,44,0.1)' }
  if (status === 'Complete') return { color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)' }
  if (status === 'Reserved') return { color: '#94A3B8', bg: '#F8F9FA' }
  return { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)' }
}

function AgentDrawer({ agent, onClose }) {
  const trainingData = TRAINING.trainees.find(trainee => trainee.id === agent.id)

  return (
    <>
      <div style={drawerStyles.backdrop} onClick={onClose} />
      <div style={drawerStyles.drawer}>
        <div style={drawerStyles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ ...drawerStyles.avatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
            <div>
              <div style={drawerStyles.name}>{agent.name}</div>
              <div style={drawerStyles.role}>{agent.role}</div>
            </div>
          </div>
          <button type="button" style={drawerStyles.closeButton} onClick={onClose}><IconX size={12} color="#64748B" /></button>
        </div>

        <div style={drawerStyles.body}>
          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Contact</div>
            <div style={drawerStyles.infoList}>
              {[
                ['Email', agent.email],
                ['Phone', agent.phone],
                ['Region', agent.region],
                ['Hire Date', agent.hireDate],
                ['Trainer', trainerName(agent.trainerId)],
                ['License', `${agent.licenseState} · Exp ${agent.licenseExpiry}`],
              ].map(([label, value]) => (
                <div key={label} style={drawerStyles.infoRow}>
                  <span style={drawerStyles.infoLabel}>{label}</span>
                  <span style={drawerStyles.infoValue}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Q2 Production</div>
            {agent.reserved ? (
              <div style={drawerStyles.note}>Reserved seat — production will appear once the account is activated.</div>
            ) : (
              <>
                <div style={drawerStyles.q2Label}>
                  <span style={drawerStyles.q2Actual}>${agent.q2Actual.toLocaleString()}</span>
                  <span style={drawerStyles.q2Target}> / ${agent.q2Target.toLocaleString()} target</span>
                </div>
                <div style={drawerStyles.progressTrack}>
                  <div
                    style={{
                      ...drawerStyles.progressFill,
                      width: `${agent.q2Target > 0 ? Math.min(100, Math.round((agent.q2Actual / agent.q2Target) * 100)) : 0}%`,
                    }}
                  />
                </div>
              </>
            )}
          </div>

          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Training</div>
            {trainingData ? (
              <div style={drawerStyles.milestoneList}>
                {TRAINING.milestones.map((milestone, index) => {
                  const progress = trainingData.progress.find(item => item.milestoneId === milestone.id)
                  return (
                    <div
                      key={milestone.id}
                      style={{
                        ...drawerStyles.milestoneRow,
                        borderBottom: index === TRAINING.milestones.length - 1 ? 'none' : '1px solid #F1F5F9',
                      }}
                    >
                      <span style={{ ...drawerStyles.milestoneDot, color: progress?.completed ? '#0EA5E9' : progress?.traineeCompleted ? '#6366F1' : '#C5C3BB' }}>
                        {progress?.completed ? <IconCheck size={12} color="#0EA5E9" /> : progress?.traineeCompleted ? <IconMinusCircle size={12} color="#6366F1" /> : <IconCircle size={12} color="#C5C3BB" />}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={drawerStyles.milestoneTitle}>{milestone.title}</div>
                        <div style={drawerStyles.milestoneDate}>
                          {progress?.completed
                            ? `Confirmed ${progress.date}`
                            : progress?.traineeCompleted
                            ? `Awaiting trainer · ${progress.date}`
                            : `Due ${progress?.date}`}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div style={drawerStyles.note}>Reserved seat — onboarding will begin after activation.</div>
            )}
          </div>

          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Clients ({agent.clients.length})</div>
            {agent.clients.length > 0 ? (
              agent.clients.map((client, index) => (
                <div
                  key={client.id}
                  style={{
                    ...drawerStyles.clientRow,
                    borderBottom: index === agent.clients.length - 1 ? 'none' : '1px solid #F1F5F9',
                  }}
                >
                  <div style={{ ...drawerStyles.clientAvatar, backgroundColor: client.avatarColor }}>{client.initials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={drawerStyles.clientName}>{client.name}</div>
                    <div style={drawerStyles.clientSub}>{client.occupation}</div>
                  </div>
                  <div style={drawerStyles.clientValue}>{client.status}</div>
                </div>
              ))
            ) : (
              <div style={drawerStyles.note}>No client assignments yet.</div>
            )}
          </div>

          <div style={drawerStyles.section}>
            <div style={drawerStyles.sectionTitle}>Open Tasks ({agent.openTasks.length})</div>
            {agent.openTasks.length > 0 ? (
              agent.openTasks.slice(0, 5).map((task, index) => (
                <div
                  key={task.id}
                  style={{
                    ...drawerStyles.taskRow,
                    borderBottom: index === Math.min(agent.openTasks.length, 5) - 1 ? 'none' : '1px solid #F1F5F9',
                  }}
                >
                  <div style={drawerStyles.taskDot} />
                  <div>
                    <div style={drawerStyles.taskTitle}>{task.description}</div>
                    <div style={drawerStyles.taskMeta}>{task.clientName || 'Internal'} · Due {task.dueDate}</div>
                  </div>
                </div>
              ))
            ) : (
              <div style={drawerStyles.note}>No open tasks assigned right now.</div>
            )}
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
    backgroundColor: 'rgba(15,23,42,0.25)',
    zIndex: 200,
    backdropFilter: 'blur(2px)',
  },
  drawer: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: '420px',
    backgroundColor: '#FFFFFF',
    boxShadow: '-4px 0 32px rgba(15,23,42,0.12)',
    zIndex: 201,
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
    padding: '24px 24px 20px',
    borderBottom: '1px solid #F1F5F9',
  },
  avatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    color: '#F8F9FA',
  },
  name: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px',
    fontWeight: '600',
    color: '#0F172A',
  },
  role: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    marginTop: '2px',
  },
  closeButton: {
    width: '30px',
    height: '30px',
    border: 'none',
    borderRadius: '6px',
    backgroundColor: '#F8F9FA',
    color: '#64748B',
    cursor: 'pointer',
  },
  body: {
    padding: '20px 24px 40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  section: {},
  sectionTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '12px',
  },
  infoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
  },
  infoLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#94A3B8',
  },
  infoValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#0F172A',
    textAlign: 'right',
  },
  q2Label: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '15px',
    color: '#0F172A',
    marginBottom: '8px',
  },
  q2Actual: { fontWeight: '700' },
  q2Target: { color: '#94A3B8' },
  progressTrack: {
    height: '6px',
    borderRadius: '4px',
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '4px',
    backgroundColor: '#0EA5E9',
  },
  milestoneList: {
    border: '1px solid #F1F5F9',
    borderRadius: '10px',
    overflow: 'hidden',
  },
  milestoneRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '12px 14px',
  },
  milestoneDot: {
    width: '16px',
    textAlign: 'center',
    fontSize: '13px',
    fontWeight: '700',
    flexShrink: 0,
  },
  milestoneTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    lineHeight: '1.4',
  },
  milestoneDate: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
    marginTop: '2px',
  },
  clientRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 0',
  },
  clientAvatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    color: '#F8F9FA',
  },
  clientName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
  },
  clientSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
  },
  clientValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#64748B',
    marginLeft: 'auto',
  },
  taskRow: {
    display: 'flex',
    gap: '10px',
    padding: '10px 0',
  },
  taskDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: '#6366F1',
    marginTop: '6px',
    flexShrink: 0,
  },
  taskTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#0F172A',
    lineHeight: '1.45',
  },
  taskMeta: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
    marginTop: '2px',
  },
  note: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.6',
    backgroundColor: '#FAFAF8',
    borderRadius: '8px',
    padding: '12px',
  },
}

export default function AdminAgents() {
  const [selectedAgent, setSelectedAgent] = useState(null)

  const agentRows = useMemo(() => {
    const trainingByAgent = trainingMap()

    return AGENTS.map(agent => {
      const clients = clientsByAgent(agent.id)
      const policies = clients.flatMap(client => policiesByClient(client.id))
      const openTasks = tasksByAgent(agent.id).filter(task => !task.completed)
      const pipeline = leadsByAgent(agent.id).filter(lead => !['Closed Won', 'Closed Lost'].includes(lead.status))
      const training = trainingByAgent[agent.id] || { completed: 0, total: 0, status: 'Reserved' }
      const q2Pct = agent.q2Target > 0 ? Math.round((agent.q2Actual / agent.q2Target) * 100) : 0

      return {
        ...agent,
        clients,
        policies,
        openTasks,
        pipeline,
        training,
        q2Pct,
        trainerName: trainerName(agent.trainerId),
      }
    })
  }, [])

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Agents</h1>
          <p style={styles.sub}>Operational view across 14 agent accounts including reserved launch capacity.</p>
        </div>
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHead}>
          <div>Agent</div>
          <div>Role</div>
          <div>Status</div>
          <div style={{ textAlign: 'center' }}>Clients</div>
          <div style={{ textAlign: 'center' }}>Open Tasks</div>
          <div>Training</div>
          <div>Q2 Production</div>
        </div>

        {agentRows.map((agent, index) => {
          const state = statusTone(agent.reserved ? 'Reserved' : agent.training.status)
          const statusLabel = agent.reserved ? 'Reserved' : 'Active'

          return (
            <button
              key={agent.id}
              type="button"
              style={{
                ...styles.tableRow,
                opacity: agent.reserved ? 0.58 : 1,
                borderBottom: index === agentRows.length - 1 ? 'none' : '1px solid #F1F5F9',
              }}
              onClick={() => setSelectedAgent(agent)}
              onMouseEnter={event => { event.currentTarget.style.backgroundColor = '#FDFCFA' }}
              onMouseLeave={event => { event.currentTarget.style.backgroundColor = '#FFFFFF' }}
            >
              <div style={styles.agentCell}>
                <div style={{ ...styles.avatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
                <div>
                  <div style={styles.agentName}>{agent.name}</div>
                  <div style={styles.agentSub}>{agent.email}</div>
                </div>
              </div>
              <div style={styles.roleText}>{agent.role}</div>
              <div>
                <span style={{ ...styles.statePill, color: agent.reserved ? '#94A3B8' : '#0F172A', backgroundColor: agent.reserved ? '#F8F9FA' : '#FAFAF8' }}>
                  {statusLabel}
                </span>
              </div>
              <div style={styles.numeric}>{agent.clients.length}</div>
              <div style={styles.numeric}>{agent.openTasks.length}</div>
              <div>
                <span style={{ ...styles.trainingPill, color: state.color, backgroundColor: state.bg }}>
                  {agent.reserved ? 'Reserved' : agent.training.status}
                </span>
              </div>
              <div style={styles.productionText}>
                {agent.reserved ? 'Reserved' : `$${(agent.q2Actual / 1000).toFixed(0)}k / $${(agent.q2Target / 1000).toFixed(0)}k`}
              </div>
            </button>
          )
        })}
      </div>

      {selectedAgent && (
        <AgentDrawer agent={selectedAgent} onClose={() => setSelectedAgent(null)} />
      )}
    </div>
  )
}

const styles = {
  page: { maxWidth: '1180px', width: '100%' },
  header: { marginBottom: '24px' },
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
  tableCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  },
  tableHead: {
    display: 'grid',
    gridTemplateColumns: '280px 170px 110px 80px 90px 120px 150px',
    gap: '12px',
    padding: '12px 18px',
    backgroundColor: '#FAFAF8',
    borderBottom: '1px solid #F1F5F9',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    textAlign: 'left',
  },
  tableRow: {
    width: '100%',
    display: 'grid',
    gridTemplateColumns: '280px 170px 110px 80px 90px 120px 150px',
    gap: '12px',
    padding: '14px 18px',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background-color 120ms ease',
  },
  agentCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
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
  agentName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '2px',
  },
  agentSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
  },
  roleText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.5',
  },
  statePill: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '999px',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  trainingPill: {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '999px',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
  },
  numeric: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#0F172A',
    textAlign: 'center',
  },
  productionText: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#0F172A',
  },
}
