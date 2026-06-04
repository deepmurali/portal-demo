/**
 * AIChatPanel.jsx — Persistent right-sidebar AI policy assistant.
 * Accepts open/onToggle props from Dashboard; all chat logic unchanged.
 * Requires VITE_ANTHROPIC_API_KEY in .env
 */

import { useState, useRef, useEffect } from 'react'
import { IconSend } from './icons'
import { POLICIES } from '../data/policies'

// ── RAG context: serialize policy data into the system prompt ─────────────────

const POLICY_CONTEXT = POLICIES.map(p => `
POLICY: ${p.name}
  ID: ${p.id}
  Type: ${p.type}
  Status: ${p.status}
  Coverage: ${p.coverage}
  Monthly Premium: ${p.premium}
  Started: ${p.started}
  Renews / Term: ${p.renews}
  Beneficiary: ${p.beneficiary}
  Description: ${p.description}
  Details:
${p.details.map(d => `    - ${d.label}: ${d.value}`).join('\n')}
`).join('\n---\n')

const SYSTEM_PROMPT = `You are the AI Policy Assistant embedded in the Visionary Financial client portal for Sarah Chen.

Visionary Financial is a licensed financial services firm based in Phoenix, AZ, specializing in life insurance and long-term wealth protection planning.

SARAH'S ASSIGNED ADVISOR:
- Kassandra Talavera — Marketing Director & Financial Professional, Visionary Financial
- Email: kassandra@visionaryfinancial.com
- Phone: (602) 919-9245
- Availability: Monday–Friday, 9am–5pm MST
- To schedule a call: visit the "My Advisor" page in this portal

YOUR ROLE:
Help Sarah understand her existing coverage. You answer questions about her policies accurately and clearly — you do not provide financial advice, recommend new products, or process any changes to her account.

RESPONSE GUIDELINES:
- Keep responses under 150 words unless the question genuinely requires more detail
- Use plain language; avoid jargon where possible (e.g., "monthly payment" is clearer than "premium" for casual questions)
- Address Sarah by name when it feels natural
- Use exact figures from the policy data below — never estimate or approximate
- Do not fabricate any detail not listed in the policy data

COVERAGE CHANGE RULE — ALWAYS FOLLOW:
If Sarah asks about any of the following, you MUST end your response with the Kassandra referral block below:
  - Adding a new policy or increasing coverage amounts
  - Canceling or removing an existing policy
  - Adjusting or converting her Term Life policy
  - Changing her IUL death benefit, premium, or index allocation
  - Borrowing against or withdrawing from her IUL cash value
  - Updating or changing beneficiaries
  - Any other modification to her existing policies

Kassandra referral block (use this exact wording):
"To make any changes to your coverage, you'll need to speak with Kassandra directly. You can reach her at kassandra@visionaryfinancial.com or (602) 919-9245 — or visit your **My Advisor** page to schedule a call. She typically responds within one business day."

CLIENT POLICY DATA:
${POLICY_CONTEXT}`

const SUGGESTED = [
  'What does my IUL policy cover?',
  'Who are my beneficiaries?',
  'What is my total monthly premium?',
  'When does my Term Life policy renew?',
]

const TOPBAR_HEIGHT = 56

// ── Component ─────────────────────────────────────────────────────────────────

export default function AIChatPanel({ open, onToggle }) {
  const [messages, setMessages] = useState([])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)

  const bottomRef   = useRef(null)
  const inputRef    = useRef(null)
  const textareaRef = useRef(null)

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Focus input when panel opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150)
  }, [open])

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }, [input])

  const send = async (text) => {
    const content = (text ?? input).trim()
    if (!content || loading) return
    setInput('')

    const userMsg = { role: 'user', content }
    const history = [...messages, userMsg]
    setMessages(history)
    setLoading(true)

    try {
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
      if (!apiKey) throw new Error('Add VITE_ANTHROPIC_API_KEY to your .env file and restart the dev server.')

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 512,
          system: SYSTEM_PROMPT,
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error?.message ?? `HTTP ${res.status}`)
      }

      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.content[0].text }])
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: `Something went wrong: ${err.message}`, isError: true },
      ])
    } finally {
      setLoading(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <>
      {/* ── Edge toggle — rides with the panel's left edge via transform ── */}
      <button
        style={{
          position: 'fixed',
          right: 0,
          top: '38%',
          width: '22px',
          height: '52px',
          backgroundColor: '#FDFCFA',
          border: '1px solid #E8E6DF',
          borderRight: 'none',
          borderRadius: '6px 0 0 6px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#9B9990',
          zIndex: 920,
          boxShadow: '-3px 0 8px rgba(0,0,0,0.05)',
          transform: `translateX(${open ? -360 : 0}px)`,
          transition: 'transform 280ms cubic-bezier(0.32, 0.72, 0, 1)',
          padding: 0,
        }}
        onClick={onToggle}
        aria-label={open ? 'Collapse Policy Assistant' : 'Open Policy Assistant'}
        title={open ? 'Collapse assistant' : 'Open AI assistant'}
      >
        {/* Chevron → when open (collapse to right), ← when closed (expand from right) */}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {open
            ? <polyline points="9 18 15 12 9 6" />
            : <polyline points="15 18 9 12 15 6" />
          }
        </svg>
      </button>

      {/* ── Side panel ──────────────────────────────────────────────── */}
      <div
        role="dialog"
        aria-label="Policy Assistant"
        style={{
          position: 'fixed',
          top: `${TOPBAR_HEIGHT}px`,
          right: 0,
          height: `calc(100vh - ${TOPBAR_HEIGHT}px)`,
          width: '360px',
          backgroundColor: '#FFFFFF',
          borderLeft: '1px solid #E8E6DF',
          boxShadow: '-8px 0 40px rgba(0,0,0,0.08)',
          zIndex: 910,
          display: 'flex',
          flexDirection: 'column',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 280ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.avatar}>AI</div>
            <div>
              <div style={styles.headerTitle}>Policy Assistant</div>
              <div style={styles.headerSub}>Powered by Claude</div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={styles.messageList}>
          {messages.length === 0 && (
            <div style={styles.emptyState}>
              <div style={styles.emptyTitle}>Ask about your coverage</div>
              <div style={styles.emptyDesc}>
                Get instant answers about your policies, premiums, and benefits.
              </div>
              <div style={styles.chips}>
                {SUGGESTED.map(q => (
                  <button
                    key={q}
                    style={styles.chip}
                    onClick={() => send(q)}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#EEEAE3'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F5F3EF'}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className="bubble-in"
              style={{
                ...styles.msgRow,
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              }}
            >
              {msg.role === 'assistant' && <div style={styles.msgAvatar}>AI</div>}
              <div
                style={{
                  ...styles.bubble,
                  ...(msg.role === 'user' ? styles.userBubble : styles.assistantBubble),
                  ...(msg.isError ? styles.errorBubble : {}),
                }}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div style={styles.msgRow}>
              <div style={styles.msgAvatar}>AI</div>
              <div style={{ ...styles.bubble, ...styles.assistantBubble, padding: '14px 16px' }}>
                <span className="typing-dots">
                  <span /><span /><span />
                </span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={styles.inputRow}>
          <textarea
            ref={el => { inputRef.current = el; textareaRef.current = el }}
            style={styles.textarea}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about your policies…"
            rows={1}
            disabled={loading}
          />
          <button
            className="btn-pressable"
            style={{
              ...styles.sendBtn,
              opacity: input.trim() && !loading ? 1 : 0.35,
              cursor: input.trim() && !loading ? 'pointer' : 'default',
            }}
            onClick={() => send()}
            disabled={!input.trim() || loading}
            aria-label="Send"
          >
            <IconSend size={15} color="#FAF9F6" />
          </button>
        </div>
      </div>
    </>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 20px 18px',
    borderBottom: '1px solid #F0EDE6',
    flexShrink: 0,
  },

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },

  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    backgroundColor: '#C47F5A',
    color: '#FFFFFF',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    letterSpacing: '0.03em',
  },

  headerTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '600',
    color: '#1A1A18',
    lineHeight: '1.2',
  },

  headerSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    marginTop: '1px',
  },

  messageList: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },

  emptyState: {
    padding: '16px 4px',
  },

  emptyTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '20px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.02em',
    marginBottom: '8px',
  },

  emptyDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
    lineHeight: '1.6',
    marginBottom: '20px',
  },

  chips: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  chip: {
    textAlign: 'left',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#1A1A18',
    backgroundColor: '#F5F3EF',
    border: '1px solid #E8E6DF',
    borderRadius: '10px',
    padding: '10px 14px',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
    lineHeight: '1.4',
  },

  msgRow: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '8px',
  },

  msgAvatar: {
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    backgroundColor: '#C47F5A',
    color: '#FFFFFF',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    letterSpacing: '0.03em',
  },

  bubble: {
    maxWidth: '260px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    lineHeight: '1.6',
    padding: '10px 14px',
    borderRadius: '14px',
  },

  userBubble: {
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    borderBottomRightRadius: '4px',
  },

  assistantBubble: {
    backgroundColor: '#F5F3EF',
    color: '#1A1A18',
    border: '1px solid #E8E6DF',
    borderBottomLeftRadius: '4px',
  },

  errorBubble: {
    backgroundColor: '#FEF3F2',
    border: '1px solid #FECDCA',
    color: '#B42318',
  },

  inputRow: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '10px',
    padding: '14px 16px',
    borderTop: '1px solid #F0EDE6',
    backgroundColor: '#FDFCFA',
    flexShrink: 0,
  },

  textarea: {
    flex: 1,
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#1A1A18',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
    borderRadius: '10px',
    padding: '10px 14px',
    resize: 'none',
    outline: 'none',
    lineHeight: '1.5',
    minHeight: '40px',
    maxHeight: '120px',
    overflowY: 'auto',
  },

  sendBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#C47F5A',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'opacity 150ms ease, transform 100ms ease-out',
    marginBottom: '2px',
  },
}
