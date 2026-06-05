/**
 * AIChatPanel.jsx — Persistent right-sidebar AI policy assistant.
 * Currently runs on mock responses for demo purposes.
 * API integration ready — swap getMockResponse() with a real fetch when live.
 */

import { useState, useRef, useEffect } from 'react'
import { IconSend } from './icons'

// ── Mock response engine ──────────────────────────────────────────────────────
// Each entry has a list of keyword triggers and a response string.
// getMockResponse() finds the first match; falls back to FALLBACK_RESPONSE.

const KASSANDRA_REFERRAL =
  'To make any changes to your coverage, please speak with Kassandra directly — you can reach her at kassandra@visionaryfinancial.com or (602) 919-9245, or visit your My Advisor page to schedule a call. She typically responds within one business day.'

const MOCK_QA = [
  {
    keywords: ['hello', 'hi ', 'hey', 'good morning', 'good afternoon', 'howdy', 'sup'],
    response: `Hi Sarah! I'm your Policy Assistant. I can answer questions about your Term Life and Index Universal Life policies — things like coverage amounts, premiums, beneficiaries, and renewal dates. What would you like to know?`,
  },
  {
    keywords: ['iul', 'index universal', 'universal life', 'permanent'],
    response: `Your Index Universal Life (IUL) policy provides $750,000 in permanent life insurance coverage. It has a cash value component tied to the S&P 500 with a 0% floor and 10% cap — your cash value can grow with the market but is protected from losses.\n\nMonthly premium: $310\nStarted: March 2023\nBeneficiaries: Michael Chen (Spouse), Emma Chen (Child)\nCarrier: North American Company`,
  },
  {
    keywords: ['term life', 'term policy', 'term insurance'],
    response: `Your Term Life Insurance policy provides $500,000 in death benefit coverage over a 10-year term.\n\nMonthly premium: $142\nStarted: January 15, 2022\nRenews: January 15, 2032\nBeneficiary: Michael Chen (Spouse)\nCarrier: Protective Life Corporation\n\nPremiums stay level for the full term and the policy is fully convertible to permanent coverage.`,
  },
  {
    keywords: ['beneficiar', 'beneficiary', 'who gets', 'who is covered'],
    response: `Your current beneficiaries are:\n\nTerm Life (TL-2022-0041)\n→ Michael Chen (Spouse) — Primary\n\nIndex Universal Life (IUL-2023-0089)\n→ Michael Chen (Spouse) — Primary\n→ Emma Chen (Child) — Contingent\n\n${KASSANDRA_REFERRAL}`,
  },
  {
    keywords: ['total premium', 'how much do i pay', 'monthly payment', 'monthly cost', 'how much per month', 'what do i pay'],
    response: `Your total monthly premium across both active policies is $452:\n\n• Term Life Insurance — $142/mo\n• Index Universal Life — $310/mo\n\nBoth premiums are billed monthly and current as of today.`,
  },
  {
    keywords: ['premium', 'how much', 'payment', 'cost', 'pay'],
    response: `Here's a breakdown of your current premiums:\n\n• Term Life Insurance (TL-2022-0041) — $142/month\n• Index Universal Life (IUL-2023-0089) — $310/month\n• Total: $452/month`,
  },
  {
    keywords: ['renew', 'expire', 'expir', 'end date', 'when does', 'term end'],
    response: `Your Term Life Insurance policy (TL-2022-0041) runs for 10 years and renews on January 15, 2032 — you have about 6 years remaining on the current term.\n\nYour Index Universal Life policy is permanent and does not expire.\n\nIf you'd like to discuss your options as the term approaches, Kassandra would be happy to walk you through conversion or renewal options.`,
  },
  {
    keywords: ['total coverage', 'how much coverage', 'coverage amount', 'covered for', 'death benefit'],
    response: `Sarah, your total life insurance coverage across both active policies is $1,250,000:\n\n• Term Life Insurance — $500,000\n• Index Universal Life — $750,000\n\nBoth policies are currently Active.`,
  },
  {
    keywords: ['cash value', 'cash', 'value', 'savings', 'accumulation', 'withdrawal', 'borrow', 'loan'],
    response: `Your IUL policy (IUL-2023-0089) has an estimated cash value of $24,300 as of May 2026, up approximately $1,200 from last month. The cash value grows based on S&P 500 performance with a 0% floor (you can't lose value due to market drops) and a 10% annual cap.\n\n${KASSANDRA_REFERRAL}`,
  },
  {
    keywords: ['s&p', 's&p 500', 'index', 'market', 'floor', 'cap', 'growth', 'returns'],
    response: `Your IUL policy is indexed to the S&P 500. Here's how it works:\n\n• 0% floor — if the S&P 500 drops, your cash value doesn't lose value\n• 10% cap — if the S&P 500 gains more than 10%, your credited rate is capped at 10%\n\nThis gives you market-linked growth with downside protection. Your current estimated cash value is $24,300.`,
  },
  {
    keywords: ['advisor', 'kassandra', 'contact', 'reach', 'speak', 'call', 'email', 'schedule', 'appointment', 'meet'],
    response: `Your advisor is Kassandra Talavera, available Monday–Friday, 9am–5pm MST.\n\n📧 kassandra@visionaryfinancial.com\n📞 (602) 919-9245\n\nYou can also visit your My Advisor page in the portal to schedule a call directly. She typically responds within one business day.`,
  },
  {
    keywords: ['document', 'file', 'pdf', 'agreement', 'form', 'download'],
    response: `You have 4 documents on file:\n\n• Policy Agreement – Term Life (Jan 2022)\n• Policy Agreement – Index Universal Life (Mar 2023)\n• Annual Review Summary 2025 (May 2026) ← New\n• Beneficiary Designation Form (Jan 2022)\n\nAll documents are available in your Documents section. Head there to download any of them.`,
  },
  {
    keywords: ['review', 'annual review', 'next review', 'upcoming'],
    response: `Your next annual policy review is scheduled for March 12, 2027. Kassandra will reach out ahead of time to confirm and set an agenda.\n\nIf you'd like to move it earlier or discuss anything before then, you can contact her at kassandra@visionaryfinancial.com or (602) 919-9245.`,
  },
  {
    keywords: ['cancel', 'cancelation', 'remove', 'stop', 'end my policy'],
    response: `I'm not able to process any changes to your policies from this portal.\n\n${KASSANDRA_REFERRAL}`,
  },
  {
    keywords: ['add', 'new policy', 'more coverage', 'increase', 'upgrade', 'more insurance'],
    response: `That's great that you're thinking about expanding your coverage, Sarah! I can't make any changes or recommendations from here, but Kassandra would love to walk you through your options.\n\n${KASSANDRA_REFERRAL}`,
  },
  {
    keywords: ['thank', 'thanks', 'appreciate', 'helpful', 'great', 'perfect', 'awesome'],
    response: `You're welcome, Sarah! Feel free to ask if anything else comes up. And as always, Kassandra is available Mon–Fri if you need to go deeper on anything.`,
  },
  {
    keywords: ['what can you do', 'help', 'what do you know', 'capabilities', 'what can you answer'],
    response: `I can answer questions about your existing policies, including:\n\n• Coverage amounts and policy details\n• Monthly premiums and payment breakdown\n• Beneficiary information\n• Renewal dates and terms\n• IUL cash value and index performance\n• Documents on file\n• How to contact your advisor Kassandra\n\nFor any changes to your coverage, I'll point you to Kassandra — she handles all account modifications.`,
  },
]

// Fallback response for anything that doesn't match
const FALLBACK_RESPONSE = `That's a good question, Sarah — but it's a bit outside what I can look up directly from your policy data. For a precise answer, I'd recommend reaching out to Kassandra.\n\n📧 kassandra@visionaryfinancial.com\n📞 (602) 919-9245\n\nShe's available Monday–Friday, 9am–5pm MST and typically responds within one business day. You can also schedule a call from your My Advisor page.`

function getMockResponse(question) {
  const q = question.toLowerCase()
  for (const { keywords, response } of MOCK_QA) {
    if (keywords.some(kw => q.includes(kw))) return response
  }
  return FALLBACK_RESPONSE
}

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
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    // Mock response engine — swap this block for a real API call when live
    await new Promise(resolve => setTimeout(resolve, 700 + Math.random() * 500))
    const reply = getMockResponse(content)
    setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    setLoading(false)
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
