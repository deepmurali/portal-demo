import { useState } from 'react'
import { IconCheck, IconClipboard } from '../../components/icons'
import { tasksByAgent } from '../../data/mockData'
const TASKS = tasksByAgent('a-001')

function priorityStyle(priority) {
  if (priority === 'Urgent') return { color: '#D0342C', bg: 'rgba(208,52,44,0.08)', border: 'rgba(208,52,44,0.2)' }
  if (priority === 'High') return { color: '#C47F5A', bg: 'rgba(196,127,90,0.1)', border: 'rgba(196,127,90,0.2)' }
  return { color: '#6B6A63', bg: 'rgba(107,106,99,0.08)', border: 'rgba(107,106,99,0.15)' }
}

export default function AgentTasks() {
  const [tasks, setTasks] = useState(TASKS)

  const pending = tasks.filter(t => !t.completed).sort((a, b) => {
    const order = { Urgent: 0, High: 1, Normal: 2 }
    return order[a.priority] - order[b.priority]
  })

  const completed = tasks.filter(t => t.completed)

  const markComplete = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: true } : t))
  }

  return (
    <div className="fade-in">

      <div style={styles.header}>
        <h1 style={styles.pageTitle}>Tasks</h1>
        <p style={styles.pageSub}>{pending.length} pending · {completed.length} completed</p>
      </div>

      {/* ── Pending ── */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionTitleRow}>
            <IconClipboard size={16} color="#C47F5A" />
            <h2 style={styles.sectionTitle}>Pending</h2>
            <span style={styles.sectionCount}>{pending.length}</span>
          </div>
        </div>

        {pending.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>✓</div>
            <div style={styles.emptyText}>All tasks completed — great work!</div>
          </div>
        ) : (
          <div>
            {pending.map((task, i) => (
              <TaskRow
                key={task.id}
                task={task}
                isLast={i === pending.length - 1}
                onComplete={markComplete}
                showComplete
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Completed ── */}
      {completed.length > 0 && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionTitleRow}>
              <IconCheck size={16} color="#2D6A4F" />
              <h2 style={styles.sectionTitle}>Completed</h2>
              <span style={{ ...styles.sectionCount, backgroundColor: 'rgba(45,106,79,0.1)', color: '#2D6A4F' }}>{completed.length}</span>
            </div>
          </div>
          <div>
            {completed.map((task, i) => (
              <TaskRow
                key={task.id}
                task={task}
                isLast={i === completed.length - 1}
                showComplete={false}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

function TaskRow({ task, isLast, onComplete, showComplete }) {
  const [hovered, setHovered] = useState(false)
  const [btnHovered, setBtnHovered] = useState(false)
  const pr = priorityStyle(task.priority)

  return (
    <div
      style={{
        ...styles.taskRow,
        borderBottom: isLast ? 'none' : '1px solid #F0EDE6',
        opacity: task.completed ? 0.62 : 1,
        backgroundColor: hovered && !task.completed ? '#FDFCFA' : 'transparent',
        transition: 'background-color 150ms ease, opacity 150ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Completion indicator */}
      <div style={{
        ...styles.completionDot,
        backgroundColor: task.completed ? '#2D6A4F' : '#E8E6DF',
        border: task.completed ? 'none' : '1.5px solid #C8C5BC',
      }}>
        {task.completed && <IconCheck size={10} color="#FAF9F6" />}
      </div>

      {/* Content */}
      <div style={styles.taskContent}>
        <div style={styles.taskTopRow}>
          <div style={{ ...styles.taskDescription, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? '#9B9A93' : '#1A1A18' }}>
            {task.description}
          </div>
          {/* Priority badge */}
          <span style={{
            ...styles.priorityBadge,
            color: pr.color,
            backgroundColor: pr.bg,
            borderColor: pr.border,
          }}>
            {task.priority}
          </span>
        </div>

        <div style={styles.taskMeta}>
          {task.clientName && (
            <span style={styles.clientChip}>{task.clientName}</span>
          )}
          <span style={styles.dueDate}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            Due {task.dueDate}
          </span>
        </div>
      </div>

      {/* Mark complete button */}
      {showComplete && (
        <button
          style={{
            ...styles.completeBtn,
            ...(btnHovered ? styles.completeBtnHover : {}),
          }}
          onClick={() => onComplete(task.id)}
          onMouseEnter={() => setBtnHovered(true)}
          onMouseLeave={() => setBtnHovered(false)}
          aria-label="Mark as complete"
        >
          <IconCheck size={13} color={btnHovered ? '#2D6A4F' : '#9B9A93'} />
          <span style={{ color: btnHovered ? '#2D6A4F' : '#9B9A93', transition: 'color 150ms ease' }}>
            Mark done
          </span>
        </button>
      )}
    </div>
  )
}

const styles = {
  header: {
    marginBottom: '28px',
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

  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
    marginBottom: '20px',
  },

  sectionHeader: {
    padding: '16px 24px',
    borderBottom: '1px solid #F0EDE6',
  },

  sectionTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  sectionTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.01em',
  },

  sectionCount: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '20px',
    height: '20px',
    padding: '0 6px',
    backgroundColor: 'rgba(196,127,90,0.1)',
    color: '#C47F5A',
    borderRadius: '10px',
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    fontWeight: '700',
  },

  emptyState: {
    padding: '48px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },

  emptyIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: 'rgba(45,106,79,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '22px',
    color: '#2D6A4F',
  },

  emptyText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
  },

  taskRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    padding: '18px 24px',
  },

  completionDot: {
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: '1px',
    transition: 'background-color 200ms ease, border 200ms ease',
  },

  taskContent: {
    flex: 1,
    minWidth: 0,
  },

  taskTopRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '8px',
  },

  taskDescription: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '500',
    lineHeight: '1.5',
    flex: 1,
    transition: 'color 150ms ease',
  },

  priorityBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    padding: '3px 9px',
    borderRadius: '20px',
    border: '1px solid',
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },

  taskMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },

  clientChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B6A63',
    backgroundColor: '#F5F3EF',
    border: '1px solid #E8E6DF',
    borderRadius: '20px',
    padding: '3px 9px',
  },

  dueDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
  },

  completeBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 12px',
    border: '1px solid #E8E6DF',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    transition: 'background-color 150ms ease, border-color 150ms ease',
    flexShrink: 0,
    marginTop: '2px',
  },

  completeBtnHover: {
    backgroundColor: 'rgba(45,106,79,0.06)',
    borderColor: 'rgba(45,106,79,0.3)',
  },
}
