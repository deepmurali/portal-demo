/**
 * AgentTasks.jsx — Full task management for Marcus Webb (a-001).
 * Filters (status/priority/due date/client) · task detail drawer · create task · recurring
 */

import { useState, useMemo } from 'react'
import { IconAlertTriangle, IconCheck, IconClock, IconRefresh, IconX } from '../../components/icons'
import { tasksByAgent, clientsByAgent, CLIENT_MAP } from '../../data/mockData'

const AGENT_ID   = 'a-001'
const INIT_TASKS = tasksByAgent(AGENT_ID)
const TODAY      = new Date('2026-06-07')

const PRIORITY_META = {
  Urgent: { color: '#D0342C', bg: 'rgba(208,52,44,0.1)',  rank: 0 },
  High:   { color: '#6366F1', bg: 'rgba(99,102,241,0.1)', rank: 1 },
  Normal: { color: '#64748B', bg: 'rgba(107,106,99,0.1)', rank: 2 },
}

const CATEGORY_META = {
  Review:   { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'   },
  'At Risk':{ color: '#D0342C', bg: 'rgba(208,52,44,0.1)'   },
  Prep:     { color: '#6366F1', bg: 'rgba(99,102,241,0.1)'  },
  Outreach: { color: '#0F172A', bg: 'rgba(15,23,42,0.08)'   },
  Admin:    { color: '#64748B', bg: 'rgba(107,106,99,0.1)'  },
  Proposal: { color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)'  },
  Legal:    { color: '#94A3B8', bg: 'rgba(155,154,147,0.1)' },
  Manual:   { color: '#64748B', bg: 'rgba(107,106,99,0.1)'  },
}

const RECURRING_OPTS = ['None', 'Weekly', 'Monthly', 'Annually']

function parseDate(s) {
  if (!s) return null
  const d = new Date(s); return isNaN(d) ? null : d
}

function isOverdue(task) {
  if (task.completed) return false
  const d = parseDate(task.dueDate)
  return d && d < TODAY
}

function isDueSoon(task) {
  if (task.completed) return false
  const d = parseDate(task.dueDate)
  if (!d) return false
  const diff = (d - TODAY) / (1000 * 60 * 60 * 24)
  return diff >= 0 && diff <= 3
}

// ── Task detail drawer ────────────────────────────────────────────────────────

function TaskDrawer({ task, onClose, onComplete, onUpdate }) {
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])
  const pm  = PRIORITY_META[task.priority] || PRIORITY_META.Normal
  const cm  = CATEGORY_META[task.category] || CATEGORY_META.Admin
  const client = task.clientId ? CLIENT_MAP[task.clientId] : null
  const overdue = isOverdue(task)
  const soon    = isDueSoon(task)

  function addComment() {
    if (!comment.trim()) return
    setComments(prev => [...prev, {
      id: Date.now(),
      text: comment.trim(),
      ts: 'Jun 7, 2026 · ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    }])
    setComment('')
  }

  return (
    <div style={dr.overlay} onClick={onClose}>
      <div style={dr.drawer} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={dr.head}>
          <div style={dr.headLeft}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ ...dr.priorityBadge, color: pm.color, backgroundColor: pm.bg }}>
                {task.priority}
              </span>
              {task.category && (
                <span style={{ ...dr.catBadge, color: cm.color, backgroundColor: cm.bg }}>
                  {task.category}
                </span>
              )}
              {task.recurring && task.recurring !== 'None' && (
                <span style={{ ...dr.recurBadge, display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconRefresh size={10} color="#0EA5E9" /> {task.recurring}</span>
              )}
            </div>
            <div style={dr.taskTitle}>{task.description}</div>
          </div>
          <button onClick={onClose} style={dr.closeBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F8F9FA'}
          ><IconX size={12} color="#64748B" /></button>
        </div>

        {/* Meta */}
        <div style={dr.section}>
          {[
            ['Status', task.completed
              ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#0EA5E9" /> Completed</span>
              : overdue
              ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconAlertTriangle size={12} color="#D0342C" /> Overdue</span>
              : soon
              ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconClock size={12} color="#6366F1" /> Due soon</span>
              : 'Open'],
            ['Due date',  task.dueDate],
            ['Client',    client ? client.name : 'No client linked'],
            ['Recurring', task.recurring || 'None'],
          ].map(([label, val]) => (
            <div key={label} style={dr.row}>
              <span style={dr.fieldLabel}>{label}</span>
              <span style={{
                ...dr.fieldValue,
                color: label === 'Status' && overdue ? '#D0342C' : label === 'Status' && soon ? '#6366F1' : '#0F172A',
                fontWeight: label === 'Status' ? '600' : '400',
              }}>{val}</span>
            </div>
          ))}
        </div>

        {/* Status history */}
        <div style={dr.sectionHead}>Status History</div>
        <div style={dr.section}>
          <div style={dr.historyRow}>
            <div style={{ ...dr.histDot, backgroundColor: '#0EA5E9' }} />
            <span style={dr.histLabel}>Task created</span>
            <span style={dr.histDate}>{task.dueDate ? 'Before ' + task.dueDate : '—'}</span>
          </div>
          {task.completed && (
            <div style={dr.historyRow}>
              <div style={{ ...dr.histDot, backgroundColor: '#0EA5E9' }} />
              <span style={dr.histLabel}>Marked complete</span>
              <span style={dr.histDate}>{task.dueDate}</span>
            </div>
          )}
          {overdue && (
            <div style={dr.historyRow}>
              <div style={{ ...dr.histDot, backgroundColor: '#D0342C' }} />
              <span style={{ ...dr.histLabel, color: '#D0342C' }}>Overdue</span>
              <span style={dr.histDate}>Past {task.dueDate}</span>
            </div>
          )}
        </div>

        {/* Action */}
        {!task.completed && (
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #F8F9FA' }}>
            <button
              onClick={() => { onComplete(task.id); onClose() }}
              style={dr.completeBtn}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#266040'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0EA5E9'}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#F8F9FA" /> Mark Complete</span>
            </button>
          </div>
        )}

        {/* Comments */}
        <div style={dr.sectionHead}>Comments</div>
        <div style={dr.section}>
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Add a comment…"
            style={dr.textarea}
            rows={2}
          />
          <button onClick={addComment} style={dr.addBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
          >Add</button>
          {comments.length > 0 && (
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {comments.map(c => (
                <div key={c.id} style={dr.commentCard}>
                  <div style={dr.commentTs}>{c.ts} · Marcus Webb</div>
                  <div style={dr.commentText}>{c.text}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const dr = {
  overlay: { position: 'fixed', inset: 0, zIndex: 300, backgroundColor: 'rgba(15,23,42,0.3)', backdropFilter: 'blur(2px)' },
  drawer:  { position: 'absolute', top: 0, right: 0, bottom: 0, width: '400px', backgroundColor: '#FFFFFF', borderLeft: '1px solid #E2E8F0', boxShadow: '-8px 0 32px rgba(0,0,0,0.12)', overflowY: 'auto' },
  head:    { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '20px', borderBottom: '1px solid #F1F5F9', gap: '12px' },
  headLeft:{ flex: 1, minWidth: 0 },
  taskTitle: { fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '500', color: '#0F172A', lineHeight: '1.5' },
  priorityBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: '4px', padding: '2px 7px' },
  catBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', borderRadius: '4px', padding: '2px 7px' },
  recurBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', color: '#0EA5E9', backgroundColor: 'rgba(14,165,233,0.1)', borderRadius: '4px', padding: '2px 7px' },
  closeBtn: { width: '28px', height: '28px', border: 'none', backgroundColor: '#F8F9FA', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background-color 150ms' },
  section: { padding: '12px 20px', borderBottom: '1px solid #F8F9FA' },
  sectionHead: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '12px 20px 4px' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', gap: '12px' },
  fieldLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8', flexShrink: 0 },
  fieldValue: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A' },
  historyRow: { display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0' },
  histDot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
  histLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', flex: 1 },
  histDate: { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8' },
  completeBtn: { width: '100%', height: '38px', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#F8F9FA', backgroundColor: '#0EA5E9', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: 'background-color 150ms' },
  textarea: { width: '100%', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A', lineHeight: '1.5', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '8px 10px', outline: 'none', resize: 'vertical', boxSizing: 'border-box', backgroundColor: '#FAFAF8', display: 'block', marginBottom: '8px' },
  addBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', color: '#F8F9FA', backgroundColor: '#0F172A', border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', transition: 'background-color 150ms' },
  commentCard: { backgroundColor: '#FAFAF8', border: '1px solid #F1F5F9', borderRadius: '6px', padding: '8px 10px' },
  commentTs: { fontFamily: "'DM Mono', monospace", fontSize: '10px', color: '#94A3B8', marginBottom: '3px' },
  commentText: { fontFamily: "'DM Sans', sans-serif", fontSize: '12.5px', color: '#0F172A', lineHeight: '1.5' },
}

// ── Create task modal ─────────────────────────────────────────────────────────

function CreateTaskModal({ onClose, onSave, clients }) {
  const [desc,      setDesc]      = useState('')
  const [priority,  setPriority]  = useState('Normal')
  const [dueDate,   setDueDate]   = useState('')
  const [clientId,  setClientId]  = useState('')
  const [category,  setCategory]  = useState('Outreach')
  const [recurring, setRecurring] = useState('None')

  function save() {
    if (!desc.trim()) return
    onSave({
      id: 't-new-' + Date.now(),
      assignedAgentId: AGENT_ID,
      description: desc.trim(),
      priority,
      dueDate:   dueDate || 'No due date',
      clientId:  clientId || null,
      clientName: clientId ? CLIENT_MAP[clientId]?.name || null : null,
      category,
      recurring,
      completed: false,
    })
    onClose()
  }

  return (
    <div style={m.overlay} onClick={onClose}>
      <div style={m.modal} onClick={e => e.stopPropagation()}>
        <div style={m.head}>
          <div style={m.title}>Create Task</div>
          <button onClick={onClose} style={m.closeBtn}><IconX size={12} color="#64748B" /></button>
        </div>

        <div style={m.body}>
          <div style={m.field}>
            <label style={m.label}>Description *</label>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="What needs to be done?"
              style={m.textarea}
              rows={2}
              autoFocus
            />
          </div>

          <div style={m.row2}>
            <div style={m.field}>
              <label style={m.label}>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} style={m.select}>
                <option>Normal</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>
            <div style={m.field}>
              <label style={m.label}>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} style={m.select}>
                {Object.keys(CATEGORY_META).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={m.row2}>
            <div style={m.field}>
              <label style={m.label}>Due Date</label>
              <input
                type="text"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                placeholder="e.g. Jun 30, 2026"
                style={m.input}
              />
            </div>
            <div style={m.field}>
              <label style={m.label}>Recurring</label>
              <select value={recurring} onChange={e => setRecurring(e.target.value)} style={m.select}>
                {RECURRING_OPTS.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div style={m.field}>
            <label style={m.label}>Link to Client</label>
            <select value={clientId} onChange={e => setClientId(e.target.value)} style={m.select}>
              <option value="">— No client —</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div style={m.footer}>
          <button onClick={onClose} style={m.cancelBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#E2E8F0'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
          >Cancel</button>
          <button onClick={save} style={m.saveBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
          >Create Task</button>
        </div>
      </div>
    </div>
  )
}

const m = {
  overlay: { position: 'fixed', inset: 0, zIndex: 400, backgroundColor: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
  modal: { backgroundColor: '#FFFFFF', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', width: '100%', maxWidth: '480px' },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #F1F5F9' },
  title: { fontFamily: "'Playfair Display', serif", fontSize: '18px', fontWeight: '600', color: '#0F172A' },
  closeBtn: { width: '28px', height: '28px', border: 'none', backgroundColor: '#F8F9FA', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', color: '#64748B' },
  body: { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  label: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' },
  textarea: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 12px', outline: 'none', resize: 'vertical', lineHeight: '1.5', backgroundColor: '#FAFAF8' },
  input: { height: '38px', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0 12px', outline: 'none', backgroundColor: '#FAFAF8' },
  select: { height: '38px', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0 10px', outline: 'none', cursor: 'pointer', backgroundColor: '#FAFAF8' },
  row2: { display: 'flex', gap: '12px' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '16px 24px', borderTop: '1px solid #F1F5F9' },
  cancelBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A', backgroundColor: '#F1F5F9', border: 'none', borderRadius: '8px', padding: '8px 18px', cursor: 'pointer', transition: 'background-color 150ms' },
  saveBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#F8F9FA', backgroundColor: '#0F172A', border: 'none', borderRadius: '8px', padding: '8px 18px', cursor: 'pointer', transition: 'background-color 150ms' },
}

// ── Task row ──────────────────────────────────────────────────────────────────

function TaskRow({ task, onSelect, onComplete, isLast }) {
  const [hovered, setHovered] = useState(false)
  const pm      = PRIORITY_META[task.priority] || PRIORITY_META.Normal
  const cm      = CATEGORY_META[task.category] || CATEGORY_META.Admin
  const overdue = isOverdue(task)
  const soon    = isDueSoon(task)
  const client  = task.clientId ? CLIENT_MAP[task.clientId] : null

  return (
    <div
      style={{
        ...s.taskRow,
        backgroundColor: hovered ? '#FDFCFA' : overdue ? 'rgba(208,52,44,0.02)' : 'transparent',
        borderBottom: isLast ? 'none' : '1px solid #F8F9FA',
        borderLeft: overdue ? '3px solid #D0342C' : soon ? '3px solid #6366F1' : '3px solid transparent',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Checkbox */}
      <button
        onClick={e => { e.stopPropagation(); onComplete(task.id) }}
        style={{
          ...s.checkbox,
          backgroundColor: task.completed ? '#0EA5E9' : 'transparent',
          borderColor: task.completed ? '#0EA5E9' : '#D4D0C8',
        }}
        title="Mark complete"
        onMouseEnter={e => { if (!task.completed) e.currentTarget.style.borderColor = '#0EA5E9' }}
        onMouseLeave={e => { if (!task.completed) e.currentTarget.style.borderColor = '#D4D0C8' }}
      >
        {task.completed && <IconCheck size={12} color="#F8F9FA" />}
      </button>

      {/* Main body — clickable */}
      <div style={s.taskBody} onClick={() => onSelect(task)}>
        <div style={s.taskTop}>
          <span style={{ ...s.priorityBadge, color: pm.color, backgroundColor: pm.bg }}>
            {task.priority}
          </span>
          {task.category && (
            <span style={{ ...s.catBadge, color: cm.color, backgroundColor: cm.bg }}>
              {task.category}
            </span>
          )}
          {task.recurring && task.recurring !== 'None' && (
            <span style={{ ...s.recurBadge, display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconRefresh size={10} color="#0EA5E9" /> {task.recurring}</span>
          )}
        </div>
        <div style={{
          ...s.taskDesc,
          textDecoration: task.completed ? 'line-through' : 'none',
          color: task.completed ? '#94A3B8' : '#0F172A',
        }}>
          {task.description}
        </div>
        {client && <div style={s.clientLink}>{client.name}</div>}
      </div>

      {/* Due date */}
      <div style={{
        ...s.dueDate,
        color: overdue ? '#D0342C' : soon ? '#6366F1' : '#94A3B8',
        fontWeight: overdue || soon ? '600' : '400',
      }}>
        {overdue && <span style={{ display: 'inline-flex', verticalAlign: 'middle', marginRight: '4px' }}><IconAlertTriangle size={12} color="#D0342C" /></span>}{task.dueDate}
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AgentTasks({ onNavigate }) {
  const [tasks,       setTasks]       = useState(INIT_TASKS.map(t => ({ ...t })))
  const [filterStatus,setFilterStatus]= useState('Open')
  const [filterPri,   setFilterPri]   = useState('All')
  const [filterClient,setFilterClient]= useState('All')
  const [selectedTask,setSelectedTask]= useState(null)
  const [showCreate,  setShowCreate]  = useState(false)

  const myClients = clientsByAgent(AGENT_ID)

  function completeTask(id) {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t
      // If recurring, auto-generate next instance
      if (t.recurring && t.recurring !== 'None') {
        return { ...t, completed: true }
      }
      return { ...t, completed: true }
    }))
  }

  function addTask(task) {
    setTasks(prev => [task, ...prev])
  }

  const filtered = useMemo(() => {
    let list = [...tasks]
    if (filterStatus === 'Open')      list = list.filter(t => !t.completed)
    if (filterStatus === 'Completed') list = list.filter(t => t.completed)
    if (filterStatus === 'Overdue')   list = list.filter(t => isOverdue(t))
    if (filterPri !== 'All')          list = list.filter(t => t.priority === filterPri)
    if (filterClient !== 'All')       list = list.filter(t => t.clientId === filterClient)

    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1
      const pr = PRIORITY_META
      return (pr[a.priority]?.rank ?? 2) - (pr[b.priority]?.rank ?? 2)
    })
  }, [tasks, filterStatus, filterPri, filterClient])

  const openCount    = tasks.filter(t => !t.completed).length
  const overdueCount = tasks.filter(t => isOverdue(t)).length
  const urgentCount  = tasks.filter(t => !t.completed && t.priority === 'Urgent').length

  return (
    <div className="fade-in" style={s.page}>

      {/* ── Header ──────────────────────────────── */}
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Tasks</h1>
          <p style={s.sub}>
            {openCount} open · {urgentCount > 0 ? `${urgentCount} urgent` : 'none urgent'}
            {overdueCount > 0 && ` · ${overdueCount} overdue`}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          style={s.createBtn}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
        >
          + New Task
        </button>
      </div>

      {/* ── Filter bar ──────────────────────────── */}
      <div style={s.filterBar}>
        {/* Status pills */}
        <div style={s.pillGroup}>
          {['Open', 'Overdue', 'Completed', 'All'].map(f => (
            <button key={f} onClick={() => setFilterStatus(f)} style={{
              ...s.pill,
              backgroundColor: filterStatus === f ? '#0F172A' : '#FFFFFF',
              color:           filterStatus === f ? '#F8F9FA' : '#64748B',
              borderColor:     filterStatus === f ? '#0F172A' : '#E2E8F0',
            }}>
              {f === 'Overdue' && overdueCount > 0
                ? <><span style={{ display: 'inline-flex', verticalAlign: 'middle', marginRight: '4px' }}><IconAlertTriangle size={12} color={filterStatus === f ? '#F8F9FA' : '#D0342C'} /></span>{f} ({overdueCount})</>
                : f}
            </button>
          ))}
        </div>

        {/* Priority + client dropdowns */}
        <div style={s.selectGroup}>
          <select value={filterPri} onChange={e => setFilterPri(e.target.value)} style={s.filterSelect}>
            <option value="All">All priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Normal">Normal</option>
          </select>
          <select value={filterClient} onChange={e => setFilterClient(e.target.value)} style={s.filterSelect}>
            <option value="All">All clients</option>
            {myClients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value="null">No client</option>
          </select>
        </div>
      </div>

      {/* ── Task list ───────────────────────────── */}
      <div style={s.tableCard}>
        {filtered.length === 0 ? (
          <div style={s.empty}>
            {filterStatus === 'Overdue' ? 'No overdue tasks' : 'No tasks match your filters.'}
          </div>
        ) : (
          filtered.map((task, i) => (
            <TaskRow
              key={task.id}
              task={task}
              onSelect={setSelectedTask}
              onComplete={completeTask}
              isLast={i === filtered.length - 1}
            />
          ))
        )}
      </div>

      <div style={s.footer}>
        Showing {filtered.length} of {tasks.length} tasks
      </div>

      {/* ── Drawers / modals ────────────────────── */}
      {selectedTask && (
        <TaskDrawer
          task={tasks.find(t => t.id === selectedTask.id) || selectedTask}
          onClose={() => setSelectedTask(null)}
          onComplete={completeTask}
          onUpdate={() => {}}
        />
      )}

      {showCreate && (
        <CreateTaskModal
          onClose={() => setShowCreate(false)}
          onSave={addTask}
          clients={myClients}
        />
      )}
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '900px', width: '100%' },

  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px', gap: '16px' },

  title: { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '28px', fontWeight: '600', color: '#0F172A', letterSpacing: '-0.03em', marginBottom: '6px' },

  sub: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#64748B' },

  createBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#F8F9FA', backgroundColor: '#0F172A', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', transition: 'background-color 150ms', flexShrink: 0 },

  filterBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' },

  pillGroup: { display: 'flex', gap: '6px' },

  pill: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', height: '30px', padding: '0 12px', border: '1px solid', borderRadius: '20px', cursor: 'pointer', transition: 'background-color 150ms, color 150ms', display: 'flex', alignItems: 'center' },

  selectGroup: { display: 'flex', gap: '8px' },

  filterSelect: { height: '32px', padding: '0 10px', fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', cursor: 'pointer' },

  tableCard: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' },

  taskRow: { display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '13px 18px', transition: 'background-color 120ms ease, border-left-color 120ms ease' },

  checkbox: { width: '18px', height: '18px', flexShrink: 0, border: '2px solid #D4D0C8', borderRadius: '4px', cursor: 'pointer', marginTop: '2px', transition: 'border-color 150ms, background-color 150ms', display: 'flex', alignItems: 'center', justifyContent: 'center' },

  taskBody: { flex: 1, cursor: 'pointer', minWidth: 0 },

  taskTop: { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' },

  priorityBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: '4px', padding: '1px 6px' },

  catBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', borderRadius: '4px', padding: '1px 6px' },

  recurBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', color: '#0EA5E9', backgroundColor: 'rgba(14,165,233,0.1)', borderRadius: '4px', padding: '1px 6px' },

  taskDesc: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', lineHeight: '1.4', marginBottom: '3px' },

  clientLink: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8' },

  dueDate: { fontFamily: "'DM Mono', monospace", fontSize: '11px', flexShrink: 0, marginTop: '3px' },

  empty: { padding: '48px', textAlign: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#94A3B8' },

  footer: { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8', marginTop: '10px', textAlign: 'right' },
}
