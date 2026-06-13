/**
 * OwnerTasks.jsx — Firm-wide task management for Sarah Mitchell.
 * All tasks · filter by agent/priority/status/client · assign + reassign · create task · task detail
 */

import { useState, useMemo } from 'react'
import { IconAlertTriangle, IconCheck, IconRefresh, IconX } from '../../components/icons'
import { TASKS, AGENTS, CLIENTS, AGENT_MAP, CLIENT_MAP } from '../../data/mockData'

const TODAY = new Date('2026-06-07')

const PRIORITY_META = {
  Urgent: { color: '#D0342C', bg: 'rgba(208,52,44,0.1)',  rank: 0 },
  High:   { color: '#6366F1', bg: 'rgba(99,102,241,0.1)', rank: 1 },
  Normal: { color: '#64748B', bg: 'rgba(107,106,99,0.1)', rank: 2 },
}

const CATEGORY_META = {
  Review:    { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)'   },
  'At Risk': { color: '#D0342C', bg: 'rgba(208,52,44,0.1)'   },
  Prep:      { color: '#6366F1', bg: 'rgba(99,102,241,0.1)'  },
  Outreach:  { color: '#0F172A', bg: 'rgba(15,23,42,0.08)'   },
  Admin:     { color: '#64748B', bg: 'rgba(107,106,99,0.1)'  },
  Proposal:  { color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)'  },
  Legal:     { color: '#94A3B8', bg: 'rgba(155,154,147,0.1)' },
  Manual:    { color: '#64748B', bg: 'rgba(107,106,99,0.1)'  },
}

function isOverdue(task) {
  if (task.completed) return false
  const d = new Date(task.dueDate); return !isNaN(d) && d < TODAY
}

// ── Task detail drawer ────────────────────────────────────────────────────────

function TaskDrawer({ task, onClose, onComplete, onReassign }) {
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])
  const pm      = PRIORITY_META[task.priority] || PRIORITY_META.Normal
  const cm      = CATEGORY_META[task.category] || CATEGORY_META.Admin
  const agent   = AGENT_MAP[task.assignedAgentId]
  const client  = task.clientId ? CLIENT_MAP[task.clientId] : null
  const overdue = isOverdue(task)

  function addComment() {
    if (!comment.trim()) return
    setComments(prev => [...prev, { id: Date.now(), text: comment.trim(), ts: 'Jun 7, 2026 · Now', author: 'Sarah Mitchell' }])
    setComment('')
  }

  return (
    <div style={dr.overlay} onClick={onClose}>
      <div style={dr.drawer} onClick={e => e.stopPropagation()}>
        <div style={dr.head}>
          <div style={dr.headLeft}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ ...dr.badge, color: pm.color, backgroundColor: pm.bg }}>{task.priority}</span>
              {task.category && <span style={{ ...dr.badge, color: cm.color, backgroundColor: cm.bg }}>{task.category}</span>}
              {task.recurring && task.recurring !== 'None' && <span style={{ ...dr.recurBadge, display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconRefresh size={10} color="#0EA5E9" /> {task.recurring}</span>}
            </div>
            <div style={dr.taskTitle}>{task.description}</div>
          </div>
          <button onClick={onClose} style={dr.closeBtn}><IconX size={12} color="#64748B" /></button>
        </div>

        <div style={dr.section}>
          {[
            ['Status', task.completed
              ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#0EA5E9" /> Completed</span>
              : overdue
              ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconAlertTriangle size={12} color="#D0342C" /> Overdue</span>
              : 'Open'],
            ['Due date', task.dueDate],
            ['Client',   client ? client.name : 'No client linked'],
          ].map(([label, val]) => (
            <div key={label} style={dr.row}>
              <span style={dr.fLabel}>{label}</span>
              <span style={{ ...dr.fValue, color: label === 'Status' && overdue ? '#D0342C' : '#0F172A', fontWeight: label === 'Status' ? '600' : '400' }}>{val}</span>
            </div>
          ))}

          {/* Reassign agent */}
          <div style={dr.row}>
            <span style={dr.fLabel}>Assigned to</span>
            <select
              value={task.assignedAgentId || ''}
              onChange={e => onReassign(task.id, e.target.value)}
              style={dr.agentSelect}
            >
              {AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        </div>

        {/* Agent chip */}
        {agent && (
          <div style={dr.agentRow}>
            <div style={{ ...dr.agentAvatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
            <div>
              <div style={dr.agentName}>{agent.name}</div>
              <div style={dr.agentSub}>{agent.region}</div>
            </div>
          </div>
        )}

        {/* Status history */}
        <div style={dr.sectionHead}>Status History</div>
        <div style={dr.section}>
          <div style={dr.histRow}>
            <div style={{ ...dr.histDot, backgroundColor: '#0EA5E9' }} />
            <span style={dr.histLabel}>Task created</span>
            <span style={dr.histDate}>{task.dueDate || '—'}</span>
          </div>
          {task.completed && (
            <div style={dr.histRow}>
              <div style={{ ...dr.histDot, backgroundColor: '#0EA5E9' }} />
              <span style={dr.histLabel}>Completed</span>
              <span style={dr.histDate}>{task.dueDate}</span>
            </div>
          )}
          {overdue && (
            <div style={dr.histRow}>
              <div style={{ ...dr.histDot, backgroundColor: '#D0342C' }} />
              <span style={{ ...dr.histLabel, color: '#D0342C' }}>Overdue</span>
              <span style={dr.histDate}>Past {task.dueDate}</span>
            </div>
          )}
        </div>

        {!task.completed && (
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #F8F9FA' }}>
            <button onClick={() => { onComplete(task.id); onClose() }} style={dr.completeBtn}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#266040'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0EA5E9'}
            ><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><IconCheck size={12} color="#F8F9FA" /> Mark Complete</span></button>
          </div>
        )}

        <div style={dr.sectionHead}>Comments</div>
        <div style={dr.section}>
          <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment…" style={dr.textarea} rows={2} />
          <button onClick={addComment} style={dr.addBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
          >Add</button>
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {comments.map(c => (
              <div key={c.id} style={dr.commentCard}>
                <div style={dr.commentTs}>{c.ts} · {c.author}</div>
                <div style={dr.commentText}>{c.text}</div>
              </div>
            ))}
          </div>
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
  badge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: '4px', padding: '2px 7px' },
  recurBadge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', color: '#0EA5E9', backgroundColor: 'rgba(14,165,233,0.1)', borderRadius: '4px', padding: '2px 7px' },
  closeBtn: { width: '28px', height: '28px', border: 'none', backgroundColor: '#F8F9FA', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', color: '#64748B' },
  section: { padding: '12px 20px', borderBottom: '1px solid #F8F9FA' },
  sectionHead: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '12px 20px 4px' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', gap: '12px' },
  fLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8', flexShrink: 0 },
  fValue: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A' },
  agentSelect: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', outline: 'none', backgroundColor: '#FAFAF8' },
  agentRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 20px', borderBottom: '1px solid #F8F9FA' },
  agentAvatar: { width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#F8F9FA' },
  agentName: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A' },
  agentSub: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8' },
  histRow: { display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0' },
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

function CreateModal({ onClose, onSave }) {
  const [desc,     setDesc]     = useState('')
  const [priority, setPriority] = useState('Normal')
  const [due,      setDue]      = useState('')
  const [agentId,  setAgentId]  = useState(AGENTS[0]?.id || '')
  const [clientId, setClientId] = useState('')
  const [category, setCategory] = useState('Outreach')
  const [recurring,setRecurring]= useState('None')

  function save() {
    if (!desc.trim()) return
    onSave({ id: 't-owner-' + Date.now(), description: desc.trim(), priority, dueDate: due || 'No due date', assignedAgentId: agentId, clientId: clientId || null, clientName: clientId ? CLIENT_MAP[clientId]?.name || null : null, category, recurring, completed: false })
    onClose()
  }

  return (
    <div style={mo.overlay} onClick={onClose}>
      <div style={mo.modal} onClick={e => e.stopPropagation()}>
        <div style={mo.head}>
          <div style={mo.title}>Create Task</div>
          <button onClick={onClose} style={mo.closeBtn}><IconX size={12} color="#64748B" /></button>
        </div>
        <div style={mo.body}>
          <div style={mo.field}><label style={mo.label}>Description *</label><textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="What needs to be done?" style={mo.textarea} rows={2} autoFocus /></div>
          <div style={mo.row2}>
            <div style={mo.field}><label style={mo.label}>Priority</label><select value={priority} onChange={e => setPriority(e.target.value)} style={mo.select}><option>Normal</option><option>High</option><option>Urgent</option></select></div>
            <div style={mo.field}><label style={mo.label}>Category</label><select value={category} onChange={e => setCategory(e.target.value)} style={mo.select}>{Object.keys(CATEGORY_META).map(c => <option key={c}>{c}</option>)}</select></div>
          </div>
          <div style={mo.row2}>
            <div style={mo.field}><label style={mo.label}>Due Date</label><input type="text" value={due} onChange={e => setDue(e.target.value)} placeholder="Jun 30, 2026" style={mo.input} /></div>
            <div style={mo.field}><label style={mo.label}>Recurring</label><select value={recurring} onChange={e => setRecurring(e.target.value)} style={mo.select}><option>None</option><option>Weekly</option><option>Monthly</option><option>Annually</option></select></div>
          </div>
          <div style={mo.row2}>
            <div style={mo.field}><label style={mo.label}>Assign to Agent</label><select value={agentId} onChange={e => setAgentId(e.target.value)} style={mo.select}>{AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
            <div style={mo.field}><label style={mo.label}>Link Client</label><select value={clientId} onChange={e => setClientId(e.target.value)} style={mo.select}><option value="">— None —</option>{CLIENTS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          </div>
        </div>
        <div style={mo.footer}>
          <button onClick={onClose} style={mo.cancelBtn} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#E2E8F0'} onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}>Cancel</button>
          <button onClick={save} style={mo.saveBtn} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'} onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}>Create Task</button>
        </div>
      </div>
    </div>
  )
}

const mo = {
  overlay: { position: 'fixed', inset: 0, zIndex: 400, backgroundColor: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
  modal: { backgroundColor: '#FFFFFF', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', width: '100%', maxWidth: '520px' },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #F1F5F9' },
  title: { fontFamily: "'Playfair Display', serif", fontSize: '18px', fontWeight: '600', color: '#0F172A' },
  closeBtn: { width: '28px', height: '28px', border: 'none', backgroundColor: '#F8F9FA', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', color: '#64748B' },
  body: { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px', flex: 1 },
  label: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' },
  textarea: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '10px 12px', outline: 'none', resize: 'vertical', lineHeight: '1.5', backgroundColor: '#FAFAF8' },
  input: { height: '36px', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0 10px', outline: 'none', backgroundColor: '#FAFAF8' },
  select: { height: '36px', fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0 8px', outline: 'none', cursor: 'pointer', backgroundColor: '#FAFAF8' },
  row2: { display: 'flex', gap: '12px' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '16px 24px', borderTop: '1px solid #F1F5F9' },
  cancelBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A', backgroundColor: '#F1F5F9', border: 'none', borderRadius: '8px', padding: '8px 18px', cursor: 'pointer', transition: 'background-color 150ms' },
  saveBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#F8F9FA', backgroundColor: '#0F172A', border: 'none', borderRadius: '8px', padding: '8px 18px', cursor: 'pointer', transition: 'background-color 150ms' },
}

// ── Main component ────────────────────────────────────────────────────────────

export default function OwnerTasks() {
  const [tasks,       setTasks]       = useState(TASKS.map(t => ({ ...t })))
  const [filterStatus,setFilterStatus]= useState('Open')
  const [filterPri,   setFilterPri]   = useState('All')
  const [filterAgent, setFilterAgent] = useState('All')
  const [selectedTask,setSelectedTask]= useState(null)
  const [showCreate,  setShowCreate]  = useState(false)

  function completeTask(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: true } : t))
  }

  function reassign(id, agentId) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, assignedAgentId: agentId } : t))
    if (selectedTask?.id === id) setSelectedTask(prev => ({ ...prev, assignedAgentId: agentId }))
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
    if (filterAgent !== 'All')        list = list.filter(t => t.assignedAgentId === filterAgent)
    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1
      return (PRIORITY_META[a.priority]?.rank ?? 2) - (PRIORITY_META[b.priority]?.rank ?? 2)
    })
  }, [tasks, filterStatus, filterPri, filterAgent])

  const openCount    = tasks.filter(t => !t.completed).length
  const overdueCount = tasks.filter(t => isOverdue(t)).length
  const urgentCount  = tasks.filter(t => !t.completed && t.priority === 'Urgent').length

  // Group by agent for the header stats
  const byAgent = AGENTS.map(a => ({
    agent: a,
    open: tasks.filter(t => t.assignedAgentId === a.id && !t.completed).length,
    overdue: tasks.filter(t => t.assignedAgentId === a.id && isOverdue(t)).length,
  }))

  return (
    <div className="fade-in" style={s.page}>

      <div style={s.header}>
        <div>
          <h1 style={s.title}>Team Tasks</h1>
          <p style={s.sub}>{openCount} open · {urgentCount} urgent{overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}</p>
        </div>
        <button onClick={() => setShowCreate(true)} style={s.createBtn}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#0F172A'}
        >+ Assign Task</button>
      </div>

      {/* Agent summary row */}
      <div style={s.agentBar}>
        {byAgent.map(({ agent, open, overdue }) => (
          <button
            key={agent.id}
            onClick={() => setFilterAgent(filterAgent === agent.id ? 'All' : agent.id)}
            style={{
              ...s.agentChip,
              backgroundColor: filterAgent === agent.id ? '#0F172A' : '#FFFFFF',
              borderColor:     filterAgent === agent.id ? '#0F172A' : '#E2E8F0',
            }}
          >
            <div style={{ ...s.agentAvatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
            <div style={s.agentInfo}>
              <div style={{ ...s.agentName, color: filterAgent === agent.id ? '#F8F9FA' : '#0F172A' }}>
                {agent.name.split(' ')[0]}
              </div>
              <div style={{ ...s.agentStat, color: filterAgent === agent.id ? 'rgba(250,249,246,0.6)' : '#94A3B8' }}>
                {open} open{overdue > 0 ? ` · ${overdue} overdue` : ''}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filterBar}>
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
        <select value={filterPri} onChange={e => setFilterPri(e.target.value)} style={s.filterSelect}>
          <option value="All">All priorities</option>
          <option value="Urgent">Urgent</option>
          <option value="High">High</option>
          <option value="Normal">Normal</option>
        </select>
      </div>

      {/* Table */}
      <div style={s.tableCard}>
        {/* Header */}
        <div style={s.tableHead}>
          <div style={s.th} />
          <div style={s.th}>Task</div>
          <div style={s.th}>Agent</div>
          <div style={s.th}>Client</div>
          <div style={s.th}>Priority</div>
          <div style={s.th}>Due</div>
        </div>

        {filtered.length === 0 ? (
          <div style={s.empty}>No tasks match your filters.</div>
        ) : (
          filtered.map((task, i) => {
            const pm     = PRIORITY_META[task.priority] || PRIORITY_META.Normal
            const agent  = AGENT_MAP[task.assignedAgentId]
            const client = task.clientId ? CLIENT_MAP[task.clientId] : null
            const overdue = isOverdue(task)

            return (
              <div key={task.id} style={{
                ...s.row,
                backgroundColor: overdue && !task.completed ? 'rgba(208,52,44,0.02)' : 'transparent',
                borderBottom: i === filtered.length - 1 ? 'none' : '1px solid #F8F9FA',
                borderLeft: overdue && !task.completed ? '3px solid #D0342C' : '3px solid transparent',
              }}>
                {/* Checkbox */}
                <button
                  onClick={() => completeTask(task.id)}
                  style={{ ...s.checkbox, backgroundColor: task.completed ? '#0EA5E9' : 'transparent', borderColor: task.completed ? '#0EA5E9' : '#D4D0C8' }}
                >
                  {task.completed && <IconCheck size={12} color="#F8F9FA" />}
                </button>

                {/* Description */}
                <div style={{ cursor: 'pointer' }} onClick={() => setSelectedTask(task)}>
                  <div style={{ ...s.taskDesc, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? '#94A3B8' : '#0F172A' }}>
                    {task.description}
                  </div>
                  {task.recurring && task.recurring !== 'None' && <span style={{ ...s.recurTag, display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconRefresh size={10} color="#0EA5E9" /> {task.recurring}</span>}
                </div>

                {/* Agent */}
                <div style={s.agentCell}>
                  {agent && (
                    <>
                      <div style={{ ...s.agentDot, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
                      <span style={s.agentLabel}>{agent.name.split(' ')[0]}</span>
                    </>
                  )}
                </div>

                {/* Client */}
                <div style={s.metaCell}>{client ? client.name : <span style={{ color: '#D4D0C8' }}>—</span>}</div>

                {/* Priority */}
                <div style={s.metaCell}>
                  <span style={{ ...s.badge, color: pm.color, backgroundColor: pm.bg }}>{task.priority}</span>
                </div>

                {/* Due */}
                <div style={{ ...s.metaCell, ...s.mono, color: overdue && !task.completed ? '#D0342C' : '#64748B' }}>
                  {task.dueDate}
                </div>
              </div>
            )
          })
        )}
      </div>

      <div style={s.footer}>Showing {filtered.length} of {tasks.length} tasks</div>

      {selectedTask && (
        <TaskDrawer
          task={tasks.find(t => t.id === selectedTask.id) || selectedTask}
          onClose={() => setSelectedTask(null)}
          onComplete={completeTask}
          onReassign={reassign}
        />
      )}
      {showCreate && <CreateModal onClose={() => setShowCreate(false)} onSave={addTask} />}
    </div>
  )
}

const s = {
  page: { maxWidth: '1100px', width: '100%' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px', gap: '16px' },
  title: { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '28px', fontWeight: '600', color: '#0F172A', letterSpacing: '-0.03em', marginBottom: '6px' },
  sub: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#64748B' },
  createBtn: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#F8F9FA', backgroundColor: '#0F172A', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', transition: 'background-color 150ms', flexShrink: 0 },

  agentBar: { display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' },
  agentChip: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', border: '1px solid', borderRadius: '10px', cursor: 'pointer', transition: 'background-color 150ms, border-color 150ms', background: 'none' },
  agentAvatar: { width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0 },
  agentInfo: {},
  agentName: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', lineHeight: '1.2' },
  agentStat: { fontFamily: "'DM Mono', monospace", fontSize: '10px', lineHeight: '1.4' },

  filterBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' },
  pillGroup: { display: 'flex', gap: '6px' },
  pill: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', height: '30px', padding: '0 12px', border: '1px solid', borderRadius: '20px', cursor: 'pointer', transition: 'background-color 150ms', display: 'flex', alignItems: 'center' },
  filterSelect: { height: '32px', padding: '0 10px', fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', cursor: 'pointer' },

  tableCard: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' },
  tableHead: { display: 'grid', gridTemplateColumns: '36px 1fr 120px 140px 90px 120px', padding: '10px 18px', backgroundColor: '#FAFAF8', borderBottom: '1px solid #F1F5F9', fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', alignItems: 'center' },
  th: {},
  row: { display: 'grid', gridTemplateColumns: '36px 1fr 120px 140px 90px 120px', padding: '12px 18px', alignItems: 'center', transition: 'background-color 120ms' },
  checkbox: { width: '18px', height: '18px', border: '2px solid #D4D0C8', borderRadius: '4px', cursor: 'pointer', transition: 'border-color 150ms, background-color 150ms', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  taskDesc: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', lineHeight: '1.4' },
  recurTag: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', color: '#0EA5E9', backgroundColor: 'rgba(14,165,233,0.1)', borderRadius: '4px', padding: '1px 6px', marginTop: '3px', display: 'inline-block' },
  agentCell: { display: 'flex', alignItems: 'center', gap: '6px' },
  agentDot: { width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '9px', fontWeight: '700', color: '#F8F9FA', flexShrink: 0 },
  agentLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A' },
  metaCell: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A' },
  mono: { fontFamily: "'DM Mono', monospace" },
  badge: { fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em', borderRadius: '4px', padding: '2px 6px', display: 'inline-block' },
  empty: { padding: '48px', textAlign: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#94A3B8' },
  footer: { fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#94A3B8', marginTop: '10px', textAlign: 'right' },
}
