import { useState } from 'react'
import { AGENTS, LEADS, TASKS, TRAINING, clientsByAgent } from '../../data/mockData'

const ACTIVE_AGENT_COUNT = AGENTS.length
const STALLED_TRAINEES = TRAINING.trainees.filter(trainee => trainee.status === 'Behind')
const OPEN_TASKS = TASKS.filter(task => !task.completed)
const URGENT_TASKS = [...OPEN_TASKS]
  .filter(task => task.priority === 'Urgent')
  .sort((left, right) => new Date(left.dueDate) - new Date(right.dueDate))
  .slice(0, 5)
const PIPELINE_LEADS = LEADS.filter(lead => !['Closed Won', 'Closed Lost'].includes(lead.status))

function statusMeta(status) {
  if (status === 'Behind') {
    return { color: '#D0342C', bg: 'rgba(208,52,44,0.1)' }
  }
  if (status === 'Complete') {
    return { color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)' }
  }
  return { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)' }
}

function operationalRows() {
  return AGENTS.map(agent => {
    const agentClients = clientsByAgent(agent.id)
    const openTaskCount = TASKS.filter(task => task.assignedAgentId === agent.id && !task.completed).length
    const training = TRAINING.trainees.find(trainee => trainee.id === agent.id)
    const sortedInteractions = [...agentClients]
      .map(client => client.lastInteraction)
      .filter(Boolean)
      .sort((left, right) => new Date(right) - new Date(left))

    return {
      ...agent,
      clientCount: agentClients.length,
      openTaskCount,
      trainingStatus: training?.status || (agent.reserved ? 'Reserved' : 'On Track'),
      lastInteraction: sortedInteractions[0] || (agent.reserved ? 'Reserved slot' : 'No client activity yet'),
    }
  })
}

function KpiCard({ label, value, sub, accent }) {
  return (
    <div style={styles.kpiCard}>
      <div style={{ ...styles.kpiAccent, backgroundColor: accent }} />
      <div style={styles.kpiLabel}>{label}</div>
      <div style={styles.kpiValue}>{value}</div>
      <div style={styles.kpiSub}>{sub}</div>
    </div>
  )
}

function ActionButton({ label, sub, accent, onClick }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      style={{
        ...styles.actionButton,
        backgroundColor: hovered ? '#F8F9FA' : '#FAFAF8',
        borderColor: hovered ? '#D6D2CA' : '#E2E8F0',
      }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ ...styles.actionIcon, backgroundColor: `${accent}18` }} />
      <div style={styles.actionText}>
        <div style={styles.actionLabel}>{label}</div>
        <div style={styles.actionSub}>{sub}</div>
      </div>
      <div style={styles.actionChevron}>›</div>
    </button>
  )
}

function Toast({ message, visible }) {
  return (
    <div
      style={{
        ...styles.toast,
        opacity: visible ? 1 : 0,
      }}
    >
      {message}
    </div>
  )
}

export default function AdminOverview({ onImportClick }) {
  const [toast, setToast] = useState({ visible: false, message: '' })
  const activityRows = operationalRows()

  function showToast(message) {
    setToast({ visible: true, message })
    window.setTimeout(() => {
      setToast({ visible: false, message: '' })
    }, 2200)
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Operational Command Center</h1>
          <p style={styles.sub}>Firm-wide operations, onboarding, and training coordination for June 8, 2026.</p>
        </div>
      </div>

      <div style={styles.kpiGrid}>
        <KpiCard label="Total Agents" value={ACTIVE_AGENT_COUNT} sub="11 active advisors · 3 reserved seats" accent="#0EA5E9" />
        <KpiCard label="Active Trainees" value={TRAINING.trainees.filter(trainee => trainee.status !== 'Complete').length} sub="trainees still in progress" accent="#0F172A" />
        <KpiCard label="Open Tasks" value={OPEN_TASKS.length} sub={`${URGENT_TASKS.length} urgent this week`} accent="#6366F1" />
        <KpiCard label="Leads in Pipeline" value={PIPELINE_LEADS.length} sub="active prospects across the firm" accent="#0EA5E9" />
      </div>

      <div style={styles.contentGrid}>
        <div style={styles.leftColumn}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Quick Actions</div>
            </div>
            <div style={styles.actionList}>
              <ActionButton
                label="Import Data"
                sub="Preview a spreadsheet and map it into the portal"
                accent="#0EA5E9"
                onClick={onImportClick}
              />
              <ActionButton
                label="Add Agent"
                sub="Create a new advisor seat or activate a reserved slot"
                accent="#0F172A"
                onClick={() => showToast('Add Agent workflow staged for the next build')}
              />
              <ActionButton
                label="Assign Task"
                sub="Create a new task and route it to the right advisor"
                accent="#6366F1"
                onClick={() => showToast('Task assignment modal is ready on the Tasks page')}
              />
              <ActionButton
                label="Review Training"
                sub="Jump into stalled trainee milestones and approvals"
                accent="#0EA5E9"
                onClick={() => showToast('Open the Training page to manage milestone confirmations')}
              />
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Stalled Trainees</div>
              <div style={styles.cardMeta}>{STALLED_TRAINEES.length} behind</div>
            </div>
            {STALLED_TRAINEES.map((trainee, index) => (
              <div
                key={trainee.id}
                style={{
                  ...styles.listRow,
                  borderBottom: index === STALLED_TRAINEES.length - 1 ? 'none' : '1px solid #F1F5F9',
                }}
              >
                <div style={{ ...styles.avatar, backgroundColor: trainee.avatarColor }}>{trainee.initials}</div>
                <div style={{ flex: 1 }}>
                  <div style={styles.listRowTitle}>{trainee.name}</div>
                  <div style={styles.listRowSub}>
                    Awaiting {trainee.progress.find(progress => progress.traineeCompleted && !progress.completed)?.milestoneId || 'trainer review'}
                  </div>
                </div>
                <span style={styles.alertPill}>Behind</span>
              </div>
            ))}
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Urgent Tasks</div>
              <div style={styles.cardMeta}>Top 5 open + urgent</div>
            </div>
            {URGENT_TASKS.map((task, index) => (
              <div
                key={task.id}
                style={{
                  ...styles.listRow,
                  borderBottom: index === URGENT_TASKS.length - 1 ? 'none' : '1px solid #F1F5F9',
                }}
              >
                <div style={styles.taskDot} />
                <div style={{ flex: 1 }}>
                  <div style={styles.listRowTitle}>{task.description}</div>
                  <div style={styles.listRowSub}>
                    {task.clientName || 'Internal'} · Due {task.dueDate}
                  </div>
                </div>
                <span style={styles.urgentPill}>Urgent</span>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>Agent Activity</div>
            <div style={styles.cardMeta}>last interaction · training · open tasks</div>
          </div>
          <div style={styles.tableHead}>
            <div>Agent</div>
            <div>Last Interaction</div>
            <div>Training</div>
            <div style={{ textAlign: 'right' }}>Open Tasks</div>
          </div>
          {activityRows.map((row, index) => {
            const trainingState = row.trainingStatus === 'Reserved' ? { color: '#94A3B8', bg: '#F8F9FA' } : statusMeta(row.trainingStatus)
            return (
              <div
                key={row.id}
                style={{
                  ...styles.tableRow,
                  opacity: row.reserved ? 0.56 : 1,
                  borderBottom: index === activityRows.length - 1 ? 'none' : '1px solid #F1F5F9',
                }}
              >
                <div style={styles.agentCell}>
                  <div style={{ ...styles.avatar, backgroundColor: row.avatarColor }}>{row.initials}</div>
                  <div>
                    <div style={styles.agentName}>{row.name}</div>
                    <div style={styles.agentSub}>{row.region}</div>
                  </div>
                </div>
                <div style={styles.tableValue}>{row.lastInteraction}</div>
                <div>
                  <span style={{ ...styles.trainingChip, color: trainingState.color, backgroundColor: trainingState.bg }}>
                    {row.trainingStatus}
                  </span>
                </div>
                <div style={{ ...styles.tableValue, textAlign: 'right', fontFamily: "'DM Mono', monospace" }}>
                  {row.openTaskCount}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}

const styles = {
  page: { maxWidth: '1360px' },
  header: { marginBottom: '24px' },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '30px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.03em',
    marginBottom: '6px',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#64748B',
    lineHeight: '1.6',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '14px',
    marginBottom: '20px',
  },
  kpiCard: {
    position: 'relative',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    padding: '18px 18px 16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    overflow: 'hidden',
  },
  kpiAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
  },
  kpiLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '8px',
  },
  kpiValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '26px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '5px',
  },
  kpiSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#94A3B8',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '360px 1fr',
    gap: '20px',
    alignItems: 'start',
  },
  leftColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 18px',
    borderBottom: '1px solid #F1F5F9',
  },
  cardTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
  },
  cardMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#94A3B8',
  },
  actionList: {
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    padding: '14px',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, border-color 150ms ease',
  },
  actionIcon: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    flexShrink: 0,
  },
  actionText: { flex: 1, textAlign: 'left' },
  actionLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '3px',
  },
  actionSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.5',
  },
  actionChevron: {
    fontSize: '18px',
    color: '#C5C3BB',
  },
  listRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
  },
  avatar: {
    width: '32px',
    height: '32px',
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
  listRowTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '2px',
  },
  listRowSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
  },
  alertPill: {
    borderRadius: '999px',
    backgroundColor: 'rgba(208,52,44,0.1)',
    color: '#D0342C',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  urgentPill: {
    borderRadius: '999px',
    backgroundColor: 'rgba(208,52,44,0.1)',
    color: '#D0342C',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
  },
  taskDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#D0342C',
    flexShrink: 0,
  },
  tableHead: {
    display: 'grid',
    gridTemplateColumns: '1.4fr 1fr 120px 90px',
    gap: '12px',
    padding: '10px 18px',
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
    gridTemplateColumns: '1.4fr 1fr 120px 90px',
    gap: '12px',
    padding: '14px 18px',
    alignItems: 'center',
  },
  agentCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  agentName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
  },
  agentSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
    marginTop: '2px',
  },
  trainingChip: {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '999px',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
  },
  tableValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
  },
  toast: {
    position: 'fixed',
    bottom: '30px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#0F172A',
    color: '#F8F9FA',
    borderRadius: '8px',
    padding: '10px 18px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    boxShadow: '0 6px 20px rgba(0,0,0,0.18)',
    transition: 'opacity 200ms ease',
    pointerEvents: 'none',
  },
}
