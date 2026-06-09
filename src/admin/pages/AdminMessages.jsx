import { useEffect, useMemo, useRef, useState } from 'react'
import { IconSend, IconX } from '../../components/icons'
import { ADMIN, AGENTS, MESSAGES, TRAINER } from '../../data/mockData'

const MY_ID = ADMIN.id
const MY_NAME = ADMIN.name
const MY_INITIALS = ADMIN.initials
const MY_COLOR = ADMIN.avatarColor
const ACTIVE_AGENTS = AGENTS.filter(agent => !agent.reserved)

const SEED_THREADS = MESSAGES.filter(message => message.senderId === MY_ID || message.recipientId === MY_ID)
const CONTACTS = [
  {
    id: TRAINER.id,
    name: TRAINER.name,
    initials: TRAINER.initials,
    color: TRAINER.avatarColor,
    role: 'Lead Agent',
  },
  ...ACTIVE_AGENTS.map(agent => ({
    id: agent.id,
    name: agent.name,
    initials: agent.initials,
    color: agent.avatarColor,
    role: agent.role,
  })),
]

function otherPerson(message) {
  if (message.senderId === MY_ID) {
    return CONTACTS.find(contact => contact.id === message.recipientId) || {
      name: 'Unknown',
      initials: '?',
      color: '#9B9A93',
    }
  }

  return {
    id: message.senderId,
    name: message.senderName,
    initials: message.senderInitials,
    color: message.senderAvatarColor,
    role: 'Advisor',
  }
}

function ComposeModal({ onClose, onSend }) {
  const [recipientId, setRecipientId] = useState(CONTACTS[0]?.id || '')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  function handleSend() {
    if (!recipientId || !subject.trim() || !body.trim()) return
    const recipient = CONTACTS.find(contact => contact.id === recipientId)
    onSend({
      id: `m-admin-${Date.now()}`,
      senderId: MY_ID,
      senderName: MY_NAME,
      senderInitials: MY_INITIALS,
      senderAvatarColor: MY_COLOR,
      recipientId,
      subject: subject.trim(),
      linkedClientId: null,
      unread: false,
      date: 'Just now',
      thread: [
        {
          from: MY_NAME,
          initials: MY_INITIALS,
          avatarColor: MY_COLOR,
          content: body.trim(),
          timestamp: 'Just now',
          mine: true,
        },
      ],
      _recipient: recipient,
    })
    onClose()
  }

  return (
    <>
      <div style={modalStyles.backdrop} onClick={onClose} />
      <div style={modalStyles.modal}>
        <div style={modalStyles.header}>
          <div style={modalStyles.title}>New Message</div>
          <button type="button" style={modalStyles.closeButton} onClick={onClose}>
            <IconX size={14} color="#6B6A63" />
          </button>
        </div>
        <div style={modalStyles.body}>
          <div style={modalStyles.field}>
            <label style={modalStyles.label}>To</label>
            <select value={recipientId} onChange={event => setRecipientId(event.target.value)} style={modalStyles.select}>
              {CONTACTS.map(contact => (
                <option key={contact.id} value={contact.id}>{contact.name} — {contact.role}</option>
              ))}
            </select>
          </div>
          <div style={modalStyles.field}>
            <label style={modalStyles.label}>Subject</label>
            <input value={subject} onChange={event => setSubject(event.target.value)} style={modalStyles.input} />
          </div>
          <div style={modalStyles.field}>
            <label style={modalStyles.label}>Message</label>
            <textarea value={body} onChange={event => setBody(event.target.value)} style={modalStyles.textarea} rows={5} />
          </div>
        </div>
        <div style={modalStyles.footer}>
          <button type="button" style={modalStyles.cancelButton} onClick={onClose}>Cancel</button>
          <button type="button" style={modalStyles.sendButton} onClick={handleSend}>
            <IconSend size={13} color="#FAF9F6" /> Send
          </button>
        </div>
      </div>
    </>
  )
}

const modalStyles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 300,
    backgroundColor: 'rgba(26,26,24,0.34)',
    backdropFilter: 'blur(3px)',
  },
  modal: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '100%',
    maxWidth: '520px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.2)',
    zIndex: 301,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '18px 24px',
    borderBottom: '1px solid #F0EDE6',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px',
    fontWeight: '600',
    color: '#1A1A18',
  },
  closeButton: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#F5F3EF',
    cursor: 'pointer',
  },
  body: {
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  select: {
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FAFAF8',
    padding: '0 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    outline: 'none',
  },
  input: {
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FAFAF8',
    padding: '0 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    outline: 'none',
  },
  textarea: {
    borderRadius: '8px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FAFAF8',
    padding: '10px 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    lineHeight: '1.5',
    resize: 'vertical',
    outline: 'none',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
    padding: '0 24px 24px',
  },
  cancelButton: {
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#F0EDE6',
    color: '#1A1A18',
    padding: '8px 14px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  sendButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    padding: '8px 14px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default function AdminMessages() {
  const [threads, setThreads] = useState(SEED_THREADS)
  const [activeId, setActiveId] = useState(SEED_THREADS[0]?.id || null)
  const [reply, setReply] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [composing, setComposing] = useState(false)
  const messageEndRef = useRef(null)

  const activeThread = threads.find(thread => thread.id === activeId)

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeId, activeThread?.thread?.length])

  const filteredThreads = useMemo(() => {
    return threads.filter(thread => {
      if (filter === 'inbox' && thread.senderId === MY_ID) return false
      if (filter === 'sent' && thread.recipientId === MY_ID) return false
      if (search.trim()) {
        const query = search.toLowerCase()
        const other = otherPerson(thread)
        return other.name.toLowerCase().includes(query) || thread.subject.toLowerCase().includes(query)
      }
      return true
    })
  }, [filter, search, threads])

  function selectThread(id) {
    setActiveId(id)
    setThreads(prev => prev.map(thread => thread.id === id ? { ...thread, unread: false } : thread))
  }

  function sendReply() {
    if (!activeThread || !reply.trim()) return
    const content = reply.trim()
    setThreads(prev => prev.map(thread => (
      thread.id === activeThread.id
        ? {
            ...thread,
            date: 'Just now',
            thread: [
              ...thread.thread,
              {
                from: MY_NAME,
                initials: MY_INITIALS,
                avatarColor: MY_COLOR,
                content,
                timestamp: 'Just now',
                mine: true,
              },
            ],
          }
        : thread
    )))
    setReply('')
  }

  function onCompose(message) {
    setThreads(prev => [message, ...prev])
    setActiveId(message.id)
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Messages</h1>
          <p style={styles.sub}>Operations inbox for onboarding, setup, and cross-team coordination.</p>
        </div>
        <button type="button" style={styles.composeButton} onClick={() => setComposing(true)}>
          Compose
        </button>
      </div>

      <div style={styles.shell}>
        <aside style={styles.sidebar}>
          <div style={styles.sidebarHeader}>
            <div style={styles.filters}>
              {['all', 'inbox', 'sent'].map(option => (
                <button
                  key={option}
                  type="button"
                  style={{
                    ...styles.filterButton,
                    ...(filter === option ? styles.filterButtonActive : {}),
                  }}
                  onClick={() => setFilter(option)}
                >
                  {option === 'all' ? 'All' : option === 'inbox' ? 'Inbox' : 'Sent'}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search threads…"
              style={styles.searchInput}
            />
          </div>

          <div style={styles.threadList}>
            {filteredThreads.map(thread => {
              const other = otherPerson(thread)
              const preview = thread.thread[thread.thread.length - 1]?.content || ''
              const active = thread.id === activeId

              return (
                <button
                  key={thread.id}
                  type="button"
                  style={{
                    ...styles.threadButton,
                    ...(active ? styles.threadButtonActive : {}),
                  }}
                  onClick={() => selectThread(thread.id)}
                >
                  <div style={{ ...styles.avatar, backgroundColor: other.color }}>{other.initials}</div>
                  <div style={styles.threadBody}>
                    <div style={styles.threadTop}>
                      <span style={styles.threadName}>{other.name}</span>
                      <span style={styles.threadDate}>{thread.date}</span>
                    </div>
                    <div style={styles.threadSubject}>{thread.subject}</div>
                    <div style={styles.threadPreview}>{preview}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        <section style={styles.conversation}>
          {activeThread ? (
            <>
              <div style={styles.conversationHeader}>
                <div>
                  <div style={styles.conversationTitle}>{activeThread.subject}</div>
                  <div style={styles.conversationSub}>{otherPerson(activeThread).name}</div>
                </div>
              </div>

              <div style={styles.messageList}>
                {activeThread.thread.map((message, index) => (
                  <div
                    key={`${activeThread.id}-${index}`}
                    style={{
                      ...styles.messageRow,
                      justifyContent: message.mine ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        ...styles.messageBubble,
                        backgroundColor: message.mine ? '#1A1A18' : '#F5F3EF',
                        color: message.mine ? '#FAF9F6' : '#1A1A18',
                      }}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
                <div ref={messageEndRef} />
              </div>

              <div style={styles.replyBox}>
                <textarea
                  value={reply}
                  onChange={event => setReply(event.target.value)}
                  style={styles.replyInput}
                  rows={3}
                  placeholder="Reply to this thread…"
                  onKeyDown={event => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      sendReply()
                    }
                  }}
                />
                <button type="button" style={styles.sendButton} onClick={sendReply}>
                  <IconSend size={13} color="#FAF9F6" /> Send
                </button>
              </div>
            </>
          ) : (
            <div style={styles.emptyState}>Select a thread to view the conversation.</div>
          )}
        </section>
      </div>

      {composing && <ComposeModal onClose={() => setComposing(false)} onSend={onCompose} />}
    </div>
  )
}

const styles = {
  page: { maxWidth: '1240px', width: '100%' },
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
    color: '#1A1A18',
    letterSpacing: '-0.02em',
    marginBottom: '6px',
  },
  sub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
  },
  composeButton: {
    border: 'none',
    borderRadius: '10px',
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    padding: '10px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  shell: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    gap: '18px',
  },
  sidebar: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  sidebarHeader: {
    padding: '16px',
    borderBottom: '1px solid #F0EDE6',
  },
  filters: {
    display: 'flex',
    gap: '8px',
    marginBottom: '12px',
  },
  filterButton: {
    border: '1px solid #E8E6DF',
    borderRadius: '20px',
    backgroundColor: '#FFFFFF',
    color: '#6B6A63',
    padding: '6px 10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  filterButtonActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
    color: '#FAF9F6',
  },
  searchInput: {
    width: '100%',
    height: '38px',
    borderRadius: '8px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FAFAF8',
    padding: '0 12px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  threadList: {
    display: 'flex',
    flexDirection: 'column',
  },
  threadButton: {
    display: 'flex',
    gap: '12px',
    border: 'none',
    borderBottom: '1px solid #F0EDE6',
    backgroundColor: '#FFFFFF',
    padding: '14px 16px',
    cursor: 'pointer',
    textAlign: 'left',
  },
  threadButtonActive: {
    backgroundColor: '#F5F3EF',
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
    color: '#FAF9F6',
    flexShrink: 0,
  },
  threadBody: { flex: 1, minWidth: 0 },
  threadTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    marginBottom: '4px',
  },
  threadName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#1A1A18',
  },
  threadDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#9B9A93',
    whiteSpace: 'nowrap',
  },
  threadSubject: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#1A1A18',
    marginBottom: '3px',
  },
  threadPreview: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#9B9A93',
    lineHeight: '1.5',
  },
  conversation: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
    borderRadius: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    display: 'flex',
    flexDirection: 'column',
    minHeight: '640px',
    overflow: 'hidden',
  },
  conversationHeader: {
    padding: '18px 22px',
    borderBottom: '1px solid #F0EDE6',
  },
  conversationTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '4px',
  },
  conversationSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
  },
  messageList: {
    flex: 1,
    overflowY: 'auto',
    padding: '18px 22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  messageRow: {
    display: 'flex',
  },
  messageBubble: {
    maxWidth: '72%',
    borderRadius: '14px',
    padding: '12px 14px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    lineHeight: '1.55',
  },
  replyBox: {
    padding: '16px 22px 22px',
    borderTop: '1px solid #F0EDE6',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  replyInput: {
    width: '100%',
    borderRadius: '10px',
    border: '1px solid #E8E6DF',
    backgroundColor: '#FAFAF8',
    padding: '12px 14px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    lineHeight: '1.5',
    outline: 'none',
    resize: 'vertical',
    boxSizing: 'border-box',
  },
  sendButton: {
    alignSelf: 'flex-end',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    padding: '8px 14px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#9B9A93',
  },
}
