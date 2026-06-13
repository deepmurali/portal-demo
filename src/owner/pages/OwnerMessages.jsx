/**
 * OwnerMessages.jsx — Internal messaging for Sarah Mitchell (u-owner)
 *
 * Shows all threads where owner is sender OR recipient:
 *   m-001  Elli → Marcus   (sent — Q2 Production Update)
 *   m-005  Diana → Elli    (received — Proposal help)
 *   m-006  Elli → Terrence (sent — Compliance exam)
 *
 * Two-panel layout: thread list (left) + conversation view (right)
 *   • Thread list: Inbox / Sent filter tabs, unread dot, search
 *   • Conversation: chat bubbles, reply, scroll-to-bottom
 *   • Compose modal: To any agent, Subject, body
 */

import { useState, useRef, useEffect } from 'react'
import { IconMail, IconSend, IconX } from '../../components/icons'
import { MESSAGES, AGENTS, OWNER } from '../../data/mockData'

const MY_ID    = 'u-owner'
const MY_NAME  = OWNER.name        // 'Sarah Mitchell'
const MY_INIT  = OWNER.initials    // 'EK'
const MY_COLOR = OWNER.avatarColor // '#6366F1'

// All threads the owner is part of (sent or received)
const SEED = MESSAGES.filter(m => m.senderId === MY_ID || m.recipientId === MY_ID)

// "Other person" for display in thread list
function otherPerson(msg) {
  if (msg.senderId === MY_ID) {
    // Sent by me — show recipient
    const agent = AGENTS.find(a => a.id === msg.recipientId)
    return agent
      ? { name: agent.name, initials: agent.initials, color: agent.avatarColor }
      : { name: 'Unknown', initials: '?', color: '#94A3B8' }
  }
  // Received — show sender
  return { name: msg.senderName, initials: msg.senderInitials, color: msg.senderAvatarColor }
}

// Derive preview text
function previewText(thread) {
  const last = thread[thread.length - 1]
  const t = last?.content || ''
  return t.length > 90 ? t.slice(0, 90) + '…' : t
}

// Compose recipients: all agents
const COMPOSE_CONTACTS = AGENTS.map(a => ({
  id: a.id, name: a.name, initials: a.initials, color: a.avatarColor, role: a.role,
}))

// ─────────────────────────────────────────────────────────────────────────────
// ThreadItem
// ─────────────────────────────────────────────────────────────────────────────

function ThreadItem({ msg, isActive, onClick }) {
  const other   = otherPerson(msg)
  const isSent  = msg.senderId === MY_ID
  const preview = previewText(msg.thread)

  return (
    <div
      style={{
        ...s.threadItem,
        backgroundColor: isActive ? '#F8F9FA' : 'transparent',
        borderLeft: `3px solid ${isActive ? '#6366F1' : 'transparent'}`,
      }}
      onClick={onClick}
      onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = '#FDFCFA' }}
      onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
    >
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{ ...s.itemAvatar, backgroundColor: other.color }}>
          {other.initials}
        </div>
        {msg.unread && <div style={s.unreadDot} />}
      </div>
      <div style={s.itemBody}>
        <div style={s.itemTopRow}>
          <span style={{
            ...s.itemName,
            fontWeight: msg.unread ? '700' : '500',
            color: isActive ? '#6366F1' : '#0F172A',
          }}>
            {other.name}
          </span>
          <span style={s.itemDate}>{msg.date}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
          {isSent && (
            <span style={s.sentChip}>Sent</span>
          )}
          <span style={{ ...s.itemSubject, fontWeight: msg.unread ? '600' : '400' }}>
            {msg.subject}
          </span>
        </div>
        <div style={s.itemPreview}>{preview}</div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ComposeModal
// ─────────────────────────────────────────────────────────────────────────────

function ComposeModal({ onClose, onSend }) {
  const [toId,    setToId]    = useState(COMPOSE_CONTACTS[0].id)
  const [subject, setSubject] = useState('')
  const [body,    setBody]    = useState('')

  function handleSend() {
    if (!subject.trim() || !body.trim()) return
    const contact = COMPOSE_CONTACTS.find(c => c.id === toId)
    onSend({
      id: `m-new-${Date.now()}`,
      senderId:          MY_ID,
      senderName:        MY_NAME,
      senderInitials:    MY_INIT,
      senderAvatarColor: MY_COLOR,
      recipientId:       toId,
      subject:           subject.trim(),
      linkedClientId:    null,
      unread: false,
      date:   'Just now',
      thread: [
        {
          from: MY_NAME, initials: MY_INIT,
          avatarColor: MY_COLOR, content: body.trim(),
          timestamp: 'Just now', mine: true,
        },
      ],
      _recipient: contact,
    })
    onClose()
  }

  return (
    <>
      <div style={s.backdrop} onClick={onClose} />
      <div style={s.modal}>
        <div style={s.modalHeader}>
          <span style={s.modalTitle}>New Message</span>
          <button style={s.closeBtn} onClick={onClose}>
            <IconX size={14} color="#64748B" />
          </button>
        </div>

        <div style={s.modalField}>
          <label style={s.modalLabel}>To</label>
          <select value={toId} onChange={e => setToId(e.target.value)} style={s.select}>
            {COMPOSE_CONTACTS.map(c => (
              <option key={c.id} value={c.id}>{c.name} — {c.role}</option>
            ))}
          </select>
        </div>

        <div style={s.modalField}>
          <label style={s.modalLabel}>Subject</label>
          <input
            value={subject}
            onChange={e => setSubject(e.target.value)}
            placeholder="Message subject…"
            style={s.input}
          />
        </div>

        <div style={s.modalField}>
          <label style={s.modalLabel}>Message</label>
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="Write your message…"
            style={{ ...s.input, resize: 'none', height: '120px', paddingTop: '10px' }}
          />
        </div>

        <div style={s.modalFooter}>
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            style={{ ...s.sendModalBtn, opacity: subject.trim() && body.trim() ? 1 : 0.45 }}
            disabled={!subject.trim() || !body.trim()}
            onClick={handleSend}
            onMouseEnter={e => { if (subject.trim() && body.trim()) e.currentTarget.style.backgroundColor = '#b8734e' }}
            onMouseLeave={e => { if (subject.trim() && body.trim()) e.currentTarget.style.backgroundColor = '#6366F1' }}
          >
            <IconSend size={13} color="#F8F9FA" /> Send
          </button>
        </div>
      </div>
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function OwnerMessages() {
  const [threads,   setThreads]   = useState(SEED)
  const [activeId,  setActiveId]  = useState(SEED[0]?.id ?? null)
  const [reply,     setReply]     = useState('')
  const [search,    setSearch]    = useState('')
  const [filter,    setFilter]    = useState('all') // 'all' | 'inbox' | 'sent'
  const [composing, setComposing] = useState(false)
  const msgEndRef = useRef(null)

  const active = threads.find(t => t.id === activeId)

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeId, active?.thread?.length])

  function selectThread(id) {
    setActiveId(id)
    setThreads(prev => prev.map(t => t.id === id ? { ...t, unread: false } : t))
    setReply('')
  }

  function sendReply() {
    const content = reply.trim()
    if (!content || !activeId) return
    setThreads(prev => prev.map(t => {
      if (t.id !== activeId) return t
      return {
        ...t,
        date: 'Just now',
        thread: [...t.thread, {
          from: MY_NAME, initials: MY_INIT,
          avatarColor: MY_COLOR, content,
          timestamp: 'Just now', mine: true,
        }],
      }
    }))
    setReply('')
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply() }
  }

  function handleCompose(newMsg) {
    setThreads(prev => [newMsg, ...prev])
    setActiveId(newMsg.id)
  }

  // Apply filter + search
  const filtered = threads.filter(t => {
    if (filter === 'inbox' && t.senderId === MY_ID) return false
    if (filter === 'sent'  && t.recipientId === MY_ID) return false
    if (search.trim()) {
      const q    = search.toLowerCase()
      const other = otherPerson(t)
      return other.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q)
    }
    return true
  })

  const inboxUnread = threads.filter(t => t.recipientId === MY_ID && t.unread).length

  // Panel: determine "other person" for header
  const activePerson = active ? otherPerson(active) : null

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Messages</h1>
          <p style={s.pageSub}>
            {inboxUnread > 0
              ? `${inboxUnread} unread message${inboxUnread > 1 ? 's' : ''}`
              : 'All caught up'}
          </p>
        </div>
        <button
          style={s.composeBtn}
          onClick={() => setComposing(true)}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#b8734e'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#6366F1'}
        >
          + New Message
        </button>
      </div>

      {/* ── Two-panel layout ── */}
      <div style={s.layout}>

        {/* ── LEFT: thread list ── */}
        <div style={s.threadList}>
          {/* Filter tabs */}
          <div style={s.filterRow}>
            {[
              { id: 'all',   label: 'All' },
              { id: 'inbox', label: 'Inbox' },
              { id: 'sent',  label: 'Sent' },
            ].map(f => (
              <button
                key={f.id}
                style={{ ...s.filterBtn, ...(filter === f.id ? s.filterBtnActive : {}) }}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
                {f.id === 'inbox' && inboxUnread > 0 && (
                  <span style={s.filterBadge}>{inboxUnread}</span>
                )}
              </button>
            ))}
          </div>

          {/* Search */}
          <div style={s.searchWrap}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search…"
              style={s.searchInput}
            />
          </div>

          {/* Thread items */}
          {filtered.length === 0 ? (
            <div style={s.emptyList}>No messages found</div>
          ) : (
            filtered.map(msg => (
              <ThreadItem
                key={msg.id}
                msg={msg}
                isActive={msg.id === activeId}
                onClick={() => selectThread(msg.id)}
              />
            ))
          )}
        </div>

        {/* ── RIGHT: conversation ── */}
        <div style={s.panel}>
          {active && activePerson ? (
            <>
              {/* Header */}
              <div style={s.panelHeader}>
                <div style={{ ...s.panelAvatar, backgroundColor: activePerson.color }}>
                  {activePerson.initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={s.panelName}>{activePerson.name}</div>
                  <div style={s.panelSubject}>{active.subject}</div>
                </div>
                {active.senderId === MY_ID ? (
                  <span style={s.dirChip}>Sent</span>
                ) : (
                  <span style={{ ...s.dirChip, color: '#0EA5E9', backgroundColor: 'rgba(99,102,241,0.1)' }}>
                    Received
                  </span>
                )}
              </div>

              {/* Messages */}
              <div style={s.msgList}>
                {active.thread.map((msg, i) => (
                  <div key={i} style={{
                    ...s.msgRow,
                    flexDirection: msg.mine ? 'row-reverse' : 'row',
                  }}>
                    {!msg.mine && (
                      <div style={{ ...s.msgAvatar, backgroundColor: msg.avatarColor }}>
                        {msg.initials}
                      </div>
                    )}
                    <div style={s.msgGroup}>
                      {!msg.mine && (
                        <div style={s.msgName}>{msg.from}</div>
                      )}
                      <div style={{ ...s.bubble, ...(msg.mine ? s.myBubble : s.theirBubble) }}>
                        {msg.content}
                      </div>
                      <div style={{ ...s.ts, textAlign: msg.mine ? 'right' : 'left' }}>
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={msgEndRef} />
              </div>

              {/* Reply */}
              <div style={s.replyBar}>
                <div style={s.replyAvatar}>{MY_INIT}</div>
                <div style={s.replyWrap}>
                  <textarea
                    style={s.replyInput}
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="Reply… (Enter to send)"
                    rows={1}
                  />
                  <button
                    style={{ ...s.sendBtn, opacity: reply.trim() ? 1 : 0.3 }}
                    onClick={sendReply}
                    disabled={!reply.trim()}
                  >
                    <IconSend size={14} color="#F8F9FA" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div style={s.emptyPanel}>
              <div style={s.emptyIcon}><IconMail size={34} color="#94A3B8" /></div>
              <div style={s.emptyTitle}>Select a conversation</div>
              <div style={s.emptySub}>Choose a thread to view and reply.</div>
            </div>
          )}
        </div>
      </div>

      {composing && (
        <ComposeModal onClose={() => setComposing(false)} onSend={handleCompose} />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '1060px' },

  pageHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '24px',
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
  composeBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600',
    color: '#F8F9FA', backgroundColor: '#6366F1',
    border: 'none', borderRadius: '9px', padding: '9px 16px',
    cursor: 'pointer', transition: 'background-color 150ms ease', whiteSpace: 'nowrap',
  },

  layout: {
    display: 'grid', gridTemplateColumns: '300px 1fr',
    height: 'calc(100vh - 220px)', minHeight: '520px',
    backgroundColor: '#FFFFFF', borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    overflow: 'hidden',
  },

  // Left panel
  threadList: {
    borderRight: '1px solid #F1F5F9', overflowY: 'auto',
    display: 'flex', flexDirection: 'column',
  },
  filterRow: {
    display: 'flex', gap: '2px',
    padding: '10px 12px 8px',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: '#FFFFFF',
    position: 'sticky', top: 0, zIndex: 1,
  },
  filterBtn: {
    flex: 1, fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#64748B',
    border: 'none', borderRadius: '6px', padding: '5px 4px',
    cursor: 'pointer', backgroundColor: 'transparent',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
    transition: 'background-color 150ms ease',
  },
  filterBtnActive: {
    backgroundColor: '#F8F9FA', color: '#0F172A', fontWeight: '600',
  },
  filterBadge: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px', fontWeight: '700',
    color: '#F8F9FA', backgroundColor: '#D0342C',
    borderRadius: '20px', padding: '0 5px', minWidth: '16px',
    textAlign: 'center', lineHeight: '16px',
  },
  searchWrap: {
    padding: '10px 12px', borderBottom: '1px solid #F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  searchInput: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#0F172A',
    backgroundColor: '#F8F9FA', border: '1px solid #E2E8F0',
    borderRadius: '8px', padding: '7px 10px', outline: 'none',
  },
  threadItem: {
    display: 'flex', gap: '11px', padding: '14px 16px',
    borderBottom: '1px solid #F5F4F0',
    cursor: 'pointer', alignItems: 'flex-start',
    transition: 'background-color 100ms ease',
  },
  itemAvatar: {
    width: '38px', height: '38px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#F8F9FA',
  },
  unreadDot: {
    position: 'absolute', top: '-1px', right: '-1px',
    width: '10px', height: '10px',
    backgroundColor: '#D0342C', borderRadius: '50%',
    border: '2px solid #FFFFFF',
  },
  itemBody: { flex: 1, minWidth: 0 },
  itemTopRow: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '3px',
  },
  itemName: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px',
    transition: 'color 150ms ease',
  },
  itemDate: {
    fontFamily: "'DM Mono', monospace", fontSize: '10px',
    color: '#94A3B8', flexShrink: 0, marginLeft: '6px',
  },
  sentChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600',
    color: '#94A3B8', backgroundColor: '#F1F5F9',
    borderRadius: '4px', padding: '1px 5px', flexShrink: 0,
  },
  itemSubject: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px',
    color: '#0F172A', lineHeight: '1.3',
  },
  itemPreview: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px',
    color: '#94A3B8', lineHeight: '1.4', marginTop: '3px',
    display: '-webkit-box', WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical', overflow: 'hidden',
  },
  emptyList: {
    padding: '24px', textAlign: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#94A3B8',
  },

  // Right panel
  panel: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  panelHeader: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '16px 22px', borderBottom: '1px solid #F1F5F9', flexShrink: 0,
  },
  panelAvatar: {
    width: '40px', height: '40px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0,
  },
  panelName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', fontWeight: '600', color: '#0F172A', marginBottom: '2px',
  },
  panelSubject: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#64748B',
  },
  dirChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#94A3B8', backgroundColor: '#F1F5F9',
    borderRadius: '20px', padding: '3px 10px', flexShrink: 0,
  },
  msgList: {
    flex: 1, overflowY: 'auto', padding: '22px',
    display: 'flex', flexDirection: 'column', gap: '14px',
  },
  msgRow: {
    display: 'flex', alignItems: 'flex-end', gap: '10px',
  },
  msgAvatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0,
  },
  msgGroup: {
    maxWidth: '72%', display: 'flex', flexDirection: 'column', gap: '4px',
  },
  msgName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8', marginBottom: '2px',
  },
  bubble: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', lineHeight: '1.6',
    padding: '10px 14px', borderRadius: '14px',
  },
  myBubble: {
    backgroundColor: '#0F172A', color: '#F8F9FA',
    borderBottomRightRadius: '4px',
  },
  theirBubble: {
    backgroundColor: '#F8F9FA', color: '#0F172A',
    border: '1px solid #E2E8F0', borderBottomLeftRadius: '4px',
  },
  ts: {
    fontFamily: "'DM Mono', monospace", fontSize: '10px',
    color: '#94A3B8', padding: '0 3px',
  },
  replyBar: {
    display: 'flex', alignItems: 'flex-end', gap: '10px',
    padding: '12px 18px', borderTop: '1px solid #F1F5F9',
    backgroundColor: '#FDFCFA', flexShrink: 0,
  },
  replyAvatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    backgroundColor: MY_COLOR,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700', color: '#F8F9FA', flexShrink: 0,
  },
  replyWrap: {
    flex: 1, display: 'flex', alignItems: 'flex-end', gap: '8px',
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0',
    borderRadius: '12px', padding: '8px 8px 8px 13px',
  },
  replyInput: {
    flex: 1, fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#0F172A',
    backgroundColor: 'transparent', border: 'none', outline: 'none',
    resize: 'none', lineHeight: '1.5',
    minHeight: '22px', maxHeight: '100px', overflowY: 'auto',
  },
  sendBtn: {
    width: '34px', height: '34px', borderRadius: '9px',
    border: 'none', backgroundColor: '#6366F1',
    cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    transition: 'opacity 150ms ease',
  },

  emptyPanel: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '10px',
  },
  emptyIcon: { fontSize: '32px', opacity: 0.2 },
  emptyTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', fontWeight: '500', color: '#64748B',
  },
  emptySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#94A3B8',
  },

  // Compose modal
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 299,
    backgroundColor: 'rgba(15,23,42,0.4)',
    backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
  },
  modal: {
    position: 'fixed', top: '50%', left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 300, width: '500px',
    backgroundColor: '#FFFFFF', borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 22px', borderBottom: '1px solid #E2E8F0',
  },
  modalTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '17px', fontWeight: '600', color: '#0F172A',
  },
  closeBtn: {
    width: '28px', height: '28px', borderRadius: '50%',
    border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF',
    cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  modalField: { padding: '14px 22px 0' },
  modalLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#64748B',
    letterSpacing: '0.04em', textTransform: 'uppercase',
    display: 'block', marginBottom: '6px',
  },
  select: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A',
    backgroundColor: '#F8F9FA', border: '1px solid #E2E8F0',
    borderRadius: '8px', padding: '9px 11px', outline: 'none', cursor: 'pointer',
  },
  input: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#0F172A',
    backgroundColor: '#F8F9FA', border: '1px solid #E2E8F0',
    borderRadius: '8px', padding: '9px 11px', outline: 'none',
  },
  modalFooter: {
    display: 'flex', justifyContent: 'flex-end', gap: '10px',
    padding: '16px 22px',
  },
  cancelBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#64748B',
    border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF',
    borderRadius: '8px', padding: '8px 16px', cursor: 'pointer',
  },
  sendModalBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600',
    color: '#F8F9FA', backgroundColor: '#6366F1',
    border: 'none', borderRadius: '8px', padding: '8px 16px',
    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
    transition: 'background-color 150ms ease',
  },
}
