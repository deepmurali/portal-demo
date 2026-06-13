import { useMemo, useState } from 'react'
import { IconX } from '../../components/icons'
import { AGENTS, CLIENTS, CLIENT_MAP, TASKS } from '../../data/mockData'

const ACTIVE_AGENTS = AGENTS.filter(agent => !agent.reserved)

const PRIORITY_META = {
  Urgent: { color: '#D0342C', bg: 'rgba(208,52,44,0.1)' },
  High: { color: '#6366F1', bg: 'rgba(99,102,241,0.1)' },
  Normal: { color: '#64748B', bg: 'rgba(107,106,99,0.1)' },
}

const CATEGORY_META = {
  Review: { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)' },
  'At Risk': { color: '#D0342C', bg: 'rgba(208,52,44,0.1)' },
  Prep: { color: '#6366F1', bg: 'rgba(99,102,241,0.1)' },
  Outreach: { color: '#0F172A', bg: 'rgba(15,23,42,0.08)' },
  Admin: { color: '#64748B', bg: 'rgba(107,106,99,0.1)' },
  Proposal: { color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)' },
  Legal: { color: '#94A3B8', bg: 'rgba(155,154,147,0.1)' },
}

function TaskModal({ onClose, onSave }) {
  const [clientId, setClientId] = useState(CLIENTS[0]?.id || '')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('Jun 30, 2026')
  const [priority, setPriority] = useState('Normal')
  const [assignedAgentId, setAssignedAgentId] = useState(ACTIVE_AGENTS[0]?.id || '')

  function save() {
    if (!description.trim()) return
    onSave({
      id: `t-admin-${Date.now()}`,
      clientId,
      clientName: CLIENT_MAP[clientId]?.name || null,
      assignedAgentId,
      description: description.trim(),
      dueDate,
      completed: false,
      priority,
      category: 'Manual',
    })
    onClose()
  }

  return (
    <div style={modalStyles.overlay} onClick={onClose}>
      <div style={modalStyles.modal} onClick={event => event.stopPropagation()}>
        <div style={modalStyles.header}>
          <div style={modalStyles.title}>Assign Task</div>
          <button type="button" style={modalStyles.closeButton} onClick={onClose}><IconX size={12} color="#64748B" /></button>
        </div>
        <div style={modalStyles.body}>
          <div style={modalStyles.field}>
            <label style={modalStyles.label}>Client</label>
            <select value={clientId} onChange={event => setClientId(event.target.value)} style={modalStyles.select}>
              {CLIENTS.map(client => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
          </div>
          <div style={modalStyles.field}>
            <label style={modalStyles.label}>Description</label>
            <textarea
              value={description}
              onChange={event => setDescription(event.target.value)}
              style={modalStyles.textarea}
              rows={3}
              placeholder="Describe the task and expected outcome"
            />
          </div>
          <div style={modalStyles.row}>
            <div style={modalStyles.field}>
              <label style={modalStyles.label}>Due Date</label>
              <input value={dueDate} onChange={event => setDueDate(event.target.value)} style={modalStyles.input} />
            </div>
            <div style={modalStyles.field}>
              <label style={modalStyles.label}>Priority</label>
              <select value={priority} onChange={event => setPriority(event.target.value)} style={modalStyles.select}>
                {Object.keys(PRIORITY_META).map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
          <div style={modalStyles.field}>
            <label style={modalStyles.label}>Assign to Agent</label>
            <select value={assignedAgentId} onChange={event => setAssignedAgentId(event.target.value)} style={modalStyles.select}>
              {ACTIVE_AGENTS.map(agent => (
                <option key={agent.id} value={agent.id}>{agent.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={modalStyles.footer}>
          <button type="button" style={modalStyles.cancelButton} onClick={onClose}>Cancel</button>
          <button type="button" style={modalStyles.saveButton} onClick={save}>Create Task</button>
        </div>
      </div>
    </div>
  )
}

const modalStyles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 400,
    backgroundColor: 'rgba(15,23,42,0.38)',
    backdropFilter: 'blur(3px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  modal: {
    width: '100%',
    maxWidth: '520px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.2)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #F1F5F9',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px',
    fontWeight: '600',
    color: '#0F172A',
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
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: 1,
  },
  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  input: {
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
  select: {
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
  textarea: {
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FAFAF8',
    padding: '10px 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    lineHeight: '1.5',
    outline: 'none',
    resize: 'vertical',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
    padding: '16px 24px 24px',
  },
  cancelButton: {
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#F1F5F9',
    color: '#0F172A',
    padding: '8px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  saveButton: {
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#0F172A',
    color: '#F8F9FA',
    padding: '8px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default function AdminTasks() {
  const [tasks, setTasks] = useState(TASKS.map(task => ({ ...task })))
  const [search, setSearch] = useState('')
  const [agentFilter, setAgentFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('Open')
  const [showModal, setShowModal] = useState(false)

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (statusFilter === 'Open' && task.completed) return false
      if (statusFilter === 'Completed' && !task.completed) return false
      if (agentFilter !== 'All' && task.assignedAgentId !== agentFilter) return false
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false
      if (search.trim()) {
        const query = search.toLowerCase()
        return (
          task.description.toLowerCase().includes(query) ||
          (task.clientName || '').toLowerCase().includes(query)
        )
      }
      return true
    })
  }, [agentFilter, categoryFilter, priorityFilter, search, statusFilter, tasks])

  function reassignTask(id, assignedAgentId) {
    setTasks(prev => prev.map(task => task.id === id ? { ...task, assignedAgentId } : task))
  }

  function toggleComplete(id) {
    setTasks(prev => prev.map(task => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  function createTask(task) {
    setTasks(prev => [task, ...prev])
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Tasks</h1>
          <p style={styles.sub}>Assign, reassign, and monitor firm-wide task execution.</p>
        </div>
        <button type="button" style={styles.primaryButton} onClick={() => setShowModal(true)}>
          Assign Task
        </button>
      </div>

      <div style={styles.controls}>
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Search tasks or linked clients…"
          style={styles.searchInput}
        />
        <select value={agentFilter} onChange={event => setAgentFilter(event.target.value)} style={styles.select}>
          <option value="All">All Agents</option>
          {ACTIVE_AGENTS.map(agent => (
            <option key={agent.id} value={agent.id}>{agent.name}</option>
          ))}
        </select>
        <select value={priorityFilter} onChange={event => setPriorityFilter(event.target.value)} style={styles.select}>
          <option value="All">All Priorities</option>
          {Object.keys(PRIORITY_META).map(priority => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
        <select value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)} style={styles.select}>
          <option value="All">All Categories</option>
          {Object.keys(CATEGORY_META).map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      <div style={styles.pills}>
        {['Open', 'Completed', 'All'].map(option => (
          <button
            key={option}
            type="button"
            style={{
              ...styles.pill,
              ...(statusFilter === option ? styles.pillActive : {}),
            }}
            onClick={() => setStatusFilter(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHead}>
          <div>Task</div>
          <div>Due</div>
          <div>Priority</div>
          <div>Category</div>
          <div>Assigned Agent</div>
          <div>Status</div>
        </div>
        {filteredTasks.map((task, index) => {
          const agent = ACTIVE_AGENTS.find(item => item.id === task.assignedAgentId)
          const priority = PRIORITY_META[task.priority] || PRIORITY_META.Normal
          const category = CATEGORY_META[task.category] || CATEGORY_META.Admin

          return (
            <div
              key={task.id}
              style={{
                ...styles.tableRow,
                borderBottom: index === filteredTasks.length - 1 ? 'none' : '1px solid #F1F5F9',
              }}
            >
              <div>
                <div style={styles.taskTitle}>{task.description}</div>
                <div style={styles.taskSub}>{task.clientName || 'Internal'}{task.clientName ? ` · ${task.clientName}` : ''}</div>
              </div>
              <div style={styles.tableValue}>{task.dueDate}</div>
              <div>
                <span style={{ ...styles.badge, color: priority.color, backgroundColor: priority.bg }}>{task.priority}</span>
              </div>
              <div>
                <span style={{ ...styles.badge, color: category.color, backgroundColor: category.bg }}>{task.category}</span>
              </div>
              <div style={styles.agentCell}>
                <div style={{ ...styles.avatar, backgroundColor: agent?.avatarColor || '#94A3B8' }}>{agent?.initials || '—'}</div>
                <select
                  value={task.assignedAgentId}
                  onChange={event => reassignTask(task.id, event.target.value)}
                  style={styles.inlineSelect}
                >
                  {ACTIVE_AGENTS.map(option => (
                    <option key={option.id} value={option.id}>{option.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <button
                  type="button"
                  style={{
                    ...styles.statusButton,
                    backgroundColor: task.completed ? 'rgba(14,165,233,0.1)' : '#F8F9FA',
                    color: task.completed ? '#0EA5E9' : '#64748B',
                  }}
                  onClick={() => toggleComplete(task.id)}
                >
                  {task.completed ? 'Completed' : 'Open'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <TaskModal onClose={() => setShowModal(false)} onSave={createTask} />
      )}
    </div>
  )
}

const styles = {
  page: { maxWidth: '1220px', width: '100%' },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '20px',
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
  controls: {
    display: 'flex',
    gap: '10px',
    marginBottom: '12px',
  },
  searchInput: {
    flex: 1,
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    outline: 'none',
  },
  select: {
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    outline: 'none',
  },
  pills: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px',
  },
  pill: {
    border: '1px solid #E2E8F0',
    borderRadius: '20px',
    backgroundColor: '#FFFFFF',
    color: '#64748B',
    padding: '6px 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  pillActive: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
    color: '#F8F9FA',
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
    gridTemplateColumns: '1.8fr 120px 110px 110px 220px 100px',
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
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '1.8fr 120px 110px 110px 220px 100px',
    gap: '12px',
    padding: '14px 18px',
    alignItems: 'center',
  },
  taskTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '3px',
  },
  taskSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#94A3B8',
  },
  tableValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '999px',
    padding: '4px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
  },
  agentCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    color: '#F8F9FA',
    flexShrink: 0,
  },
  inlineSelect: {
    flex: 1,
    height: '34px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FAFAF8',
    padding: '0 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#0F172A',
    outline: 'none',
  },
  statusButton: {
    border: 'none',
    borderRadius: '999px',
    padding: '6px 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    cursor: 'pointer',
  },
}
