import { useState } from 'react'
import { IconSend } from '../../components/icons'
import { messagesByRecipient } from '../../data/mockData'
const MESSAGES = messagesByRecipient('a-001')

export default function AgentMessages() {
  const [threads, setThreads] = useState(MESSAGES)
  const [activeId, setActiveId] = useState(MESSAGES[0].id)
  const [reply, setReply] = useState('')

  const activeThread = threads.find(t => t.id === activeId)

  const selectThread = (id) => {
    setActiveId(id)
    setThreads(prev => prev.map(t => t.id === id ? { ...t, unread: false } : t))
  }

  const sendReply = () => {
    const content = reply.trim()
    if (!content) return
    setThreads(prev => prev.map(t => {
      if (t.id !== activeId) return t
      return {
        ...t,
        thread: [
          ...t.thread,
          { from: 'Marcus Webb', initials: 'MW', avatarColor: '#C47F5A', content, timestamp: 'Just now', mine: true },
        ],
        preview: content,
      }
    }))
    setReply('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendReply()
    }
  }

  const totalUnread = threads.filter(t => t.unread).length

  return (
    <div className="fade-in">

      <div style={styles.header}>
        <h1 style={styles.pageTitle}>Messages</h1>
        <p style={styles.pageSub}>
          {totalUnread > 0 ? `${totalUnread} unread` : 'All caught up'}
        </p>
      </div>

      <div style={styles.layout}>

        {/* ── Thread list ── */}
        <div style={styles.threadList}>
          {threads.map(thread => (
            <ThreadItem
              key={thread.id}
              thread={thread}
              isActive={thread.id === activeId}
              onClick={() => selectThread(thread.id)}
            />
          ))}
        </div>

        {/* ── Active thread ── */}
        <div style={styles.threadPanel}>
          {activeThread && (
            <>
              {/* Thread header */}
              <div style={styles.threadHeader}>
                <div style={{ ...styles.threadAvatar, backgroundColor: activeThread.avatarColor }}>
                  {activeThread.initials}
                </div>
                <div>
                  <div style={styles.threadSenderName}>{activeThread.sender}</div>
                  <div style={styles.threadSubject}>{activeThread.subject}</div>
                </div>
              </div>

              {/* Messages */}
              <div style={styles.messageList}>
                {activeThread.thread.map((msg, i) => (
                  <div key={i} className="bubble-in" style={{
                    ...styles.msgRow,
                    flexDirection: msg.mine ? 'row-reverse' : 'row',
                  }}>
                    {!msg.mine && (
                      <div style={{ ...styles.msgAvatar, backgroundColor: msg.avatarColor }}>
                        {msg.initials}
                      </div>
                    )}
                    <div style={styles.msgGroup}>
                      <div style={{
                        ...styles.bubble,
                        ...(msg.mine ? styles.myBubble : styles.theirBubble),
                      }}>
                        {msg.content}
                      </div>
                      <div style={{
                        ...styles.timestamp,
                        textAlign: msg.mine ? 'right' : 'left',
                      }}>
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply input */}
              <div style={styles.replyRow}>
                <div style={{ ...styles.replyAvatar }}>MW</div>
                <div style={styles.replyInputWrap}>
                  <textarea
                    style={styles.replyInput}
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="Reply…"
                    rows={1}
                  />
                  <button
                    className="btn-pressable"
                    style={{
                      ...styles.sendBtn,
                      opacity: reply.trim() ? 1 : 0.35,
                      cursor: reply.trim() ? 'pointer' : 'default',
                    }}
                    onClick={sendReply}
                    disabled={!reply.trim()}
                    aria-label="Send reply"
                  >
                    <IconSend size={14} color="#FAF9F6" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  )
}

function ThreadItem({ thread, isActive, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      style={{
        ...styles.threadItem,
        backgroundColor: isActive ? '#F5F3EF' : hovered ? '#FDFCFA' : 'transparent',
        borderLeft: isActive ? '3px solid #C47F5A' : '3px solid transparent',
        transition: 'background-color 150ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{ ...styles.threadItemAvatar, backgroundColor: thread.avatarColor }}>
          {thread.initials}
        </div>
        {thread.unread && <div style={styles.unreadDot} />}
      </div>

      <div style={styles.threadItemBody}>
        <div style={styles.threadItemTopRow}>
          <span style={{ ...styles.threadItemSender, fontWeight: thread.unread ? '700' : '500', color: isActive ? '#C47F5A' : '#1A1A18' }}>
            {thread.sender}
          </span>
          <span style={styles.threadItemDate}>{thread.date}</span>
        </div>
        <div style={{ ...styles.threadItemSubject, fontWeight: thread.unread ? '600' : '400' }}>
          {thread.subject}
        </div>
        <div style={styles.threadItemPreview}>{thread.preview}</div>
      </div>
    </div>
  )
}

const styles = {
  header: {
    marginBottom: '24px',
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

  layout: {
    display: 'grid',
    gridTemplateColumns: '300px 1fr',
    gap: '0',
    height: 'calc(100vh - 260px)',
    minHeight: '480px',
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  threadList: {
    borderRight: '1px solid #F0EDE6',
    overflowY: 'auto',
  },

  threadItem: {
    display: 'flex',
    gap: '12px',
    padding: '16px 18px',
    borderBottom: '1px solid #F5F4F0',
    cursor: 'pointer',
    alignItems: 'flex-start',
  },

  threadItemAvatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    color: '#FAF9F6',
    letterSpacing: '0.02em',
  },

  unreadDot: {
    position: 'absolute',
    top: '-1px',
    right: '-1px',
    width: '10px',
    height: '10px',
    backgroundColor: '#D0342C',
    borderRadius: '50%',
    border: '2px solid #FFFFFF',
  },

  threadItemBody: {
    flex: 1,
    minWidth: 0,
  },

  threadItemTopRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2px',
  },

  threadItemSender: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    transition: 'color 150ms ease',
  },

  threadItemDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#9B9A93',
    flexShrink: 0,
    marginLeft: '8px',
  },

  threadItemSubject: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#1A1A18',
    marginBottom: '3px',
    lineHeight: '1.3',
  },

  threadItemPreview: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#9B9A93',
    lineHeight: '1.4',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },

  threadPanel: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },

  threadHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '18px 24px',
    borderBottom: '1px solid #F0EDE6',
    flexShrink: 0,
  },

  threadAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#FAF9F6',
    flexShrink: 0,
    letterSpacing: '0.02em',
  },

  threadSenderName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '2px',
  },

  threadSubject: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
  },

  messageList: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },

  msgRow: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '10px',
  },

  msgAvatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '600',
    color: '#FAF9F6',
    flexShrink: 0,
    letterSpacing: '0.02em',
  },

  msgGroup: {
    maxWidth: '70%',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  bubble: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    lineHeight: '1.6',
    padding: '11px 15px',
    borderRadius: '14px',
  },

  myBubble: {
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    borderBottomRightRadius: '4px',
  },

  theirBubble: {
    backgroundColor: '#F5F3EF',
    color: '#1A1A18',
    border: '1px solid #E8E6DF',
    borderBottomLeftRadius: '4px',
  },

  timestamp: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#9B9A93',
    padding: '0 4px',
  },

  replyRow: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '10px',
    padding: '14px 20px',
    borderTop: '1px solid #F0EDE6',
    backgroundColor: '#FDFCFA',
    flexShrink: 0,
  },

  replyAvatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#C47F5A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    color: '#FAF9F6',
    flexShrink: 0,
    letterSpacing: '0.02em',
    marginBottom: '2px',
  },

  replyInputWrap: {
    flex: 1,
    display: 'flex',
    alignItems: 'flex-end',
    gap: '8px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
    borderRadius: '12px',
    padding: '8px 8px 8px 14px',
    transition: 'border-color 150ms ease',
  },

  replyInput: {
    flex: 1,
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#1A1A18',
    backgroundColor: 'transparent',
    border: 'none',
    outline: 'none',
    resize: 'none',
    lineHeight: '1.5',
    minHeight: '22px',
    maxHeight: '100px',
    overflowY: 'auto',
  },

  sendBtn: {
    width: '34px',
    height: '34px',
    borderRadius: '9px',
    border: 'none',
    backgroundColor: '#C47F5A',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'opacity 150ms ease, transform 100ms ease-out',
  },
}
