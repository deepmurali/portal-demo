/**
 * AIEmailPanel.jsx — Sliding AI assistant panel for agents.
 * Generates follow-up emails and meeting prep briefings using client policy data.
 * Requires VITE_ANTHROPIC_API_KEY in .env
 */

import { useState, useEffect } from 'react'
import { IconX, IconSparkle, IconCopy, IconRefresh, IconMail, IconCheck } from '../components/icons'

const TOPBAR_HEIGHT = 56
const GMAIL_DRAFTS_ENDPOINT = 'http://localhost:3001/api/gmail/drafts'

function buildEmailPrompt(client) {
  const policyLines = client.policies.map(p =>
    `  - ${p.name} (${p.badge}): ${p.coverage} coverage, ${p.premium}, status: ${p.status}`
  ).join('\n')

  return `You are Marcus Webb, a Financial Professional at Visionary Financial in Phoenix, AZ. Write a warm, professional follow-up email to your client.

CLIENT: ${client.name}
EMAIL: ${client.email}
STATUS: ${client.status}
POLICIES:
${policyLines}
LAST INTERACTION: ${client.lastInteraction}
NEXT REVIEW: ${client.nextReview}

Write a concise, personalized follow-up email (under 200 words) that:
- Opens with a warm greeting using their first name
- References something specific about their coverage situation
- Provides a clear, low-pressure next step (schedule a call, answer questions, etc.)
- Closes professionally with Marcus Webb's signature block

Format as a ready-to-send email with Subject, then body. Do not include any explanatory notes — just the email itself.`
}

function buildMeetingPrepPrompt(client) {
  const policyLines = client.policies.map(p =>
    `  - ${p.name} (${p.id}): ${p.coverage}, ${p.premium}, status: ${p.status}`
  ).join('\n')

  return `You are an AI assistant helping Marcus Webb, a Financial Professional at Visionary Financial, prepare for a client call.

CLIENT: ${client.name}
STATUS: ${client.status}
NEXT REVIEW: ${client.nextReview}
LAST INTERACTION: ${client.lastInteraction}
POLICIES:
${policyLines}

Generate a concise meeting prep briefing as a structured bullet-point list. Include:
• Client snapshot (1-2 sentences on their situation)
• Key talking points (3-4 bullets: policy status, upcoming milestones, opportunities)
• Action items to propose during the call (2-3 bullets)
• Potential objections and how to address them (1-2 bullets)

Keep it tight — this is a quick reference card for a 30-minute call. No fluff.`
}

function parseGeneratedEmail(text) {
  const lines = text.trim().split('\n')
  const subjectIndex = lines.findIndex(line => /^subject\s*:/i.test(line.trim()))

  if (subjectIndex === -1) {
    return {
      subject: 'Follow-up from Visionary Financial',
      body: text.trim(),
    }
  }

  const subject = lines[subjectIndex].replace(/^subject\s*:\s*/i, '').trim()
  const body = [
    ...lines.slice(0, subjectIndex),
    ...lines.slice(subjectIndex + 1),
  ].join('\n').trim()

  return {
    subject: subject || 'Follow-up from Visionary Financial',
    body,
  }
}

export default function AIEmailPanel({ open, onClose, client, mode }) {
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [draftLoading, setDraftLoading] = useState(false)
  const [draftCreated, setDraftCreated] = useState(null)
  const [draftError, setDraftError] = useState('')
  const [connectUrl, setConnectUrl] = useState('')

  // Reset when client or mode changes
  useEffect(() => {
    setResult('')
    setError('')
    setGenerated(false)
    setCopied(false)
    setDraftLoading(false)
    setDraftCreated(null)
    setDraftError('')
    setConnectUrl('')
  }, [client?.id, mode])

  const generate = async () => {
    if (!client || loading) return
    setLoading(true)
    setError('')
    setResult('')
    setDraftCreated(null)
    setDraftError('')
    setConnectUrl('')

    try {
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
      if (!apiKey) throw new Error('Add VITE_ANTHROPIC_API_KEY to your .env file and restart the dev server.')

      const prompt = mode === 'email'
        ? buildEmailPrompt(client)
        : buildMeetingPrepPrompt(client)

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
          max_tokens: 600,
          messages: [{ role: 'user', content: prompt }],
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error?.message ?? `HTTP ${res.status}`)
      }

      const data = await res.json()
      setResult(data.content[0].text)
      setGenerated(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const createGmailDraft = async () => {
    if (!client || !result || mode !== 'email' || draftLoading) return

    const parsed = parseGeneratedEmail(result)
    setDraftLoading(true)
    setDraftCreated(null)
    setDraftError('')
    setConnectUrl('')

    try {
      const res = await fetch(GMAIL_DRAFTS_ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          to: client.email,
          subject: parsed.subject,
          body: parsed.body,
          clientId: client.id,
          clientName: client.name,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (data.authUrl) setConnectUrl(data.authUrl)
        throw new Error(data.error ?? `HTTP ${res.status}`)
      }

      setDraftCreated(data)
    } catch (err) {
      setDraftError(err.message)
    } finally {
      setDraftLoading(false)
    }
  }

  const modeLabel = mode === 'email' ? 'Follow-up Email' : 'Meeting Prep'
  const modeDesc = mode === 'email'
    ? `Generate a personalized follow-up email for ${client?.name ?? 'this client'}.`
    : `Generate a meeting prep briefing for your call with ${client?.name ?? 'this client'}.`

  return (
    <div
      role="dialog"
      aria-label={modeLabel}
      style={{
        position: 'fixed',
        top: `${TOPBAR_HEIGHT}px`,
        right: 0,
        height: `calc(100vh - ${TOPBAR_HEIGHT}px)`,
        width: '380px',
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
            <div style={styles.headerTitle}>{modeLabel}</div>
            <div style={styles.headerSub}>
              {client?.name ?? '—'} · Powered by Claude
            </div>
          </div>
        </div>
        <button
          style={styles.closeBtn}
          onClick={onClose}
          aria-label="Close panel"
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F0EDE6'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <IconX size={16} color="#6B6A63" />
        </button>
      </div>

      {/* Body */}
      <div style={styles.body}>
        {!generated && !loading && (
          <div style={styles.promptArea}>
            {/* Client context pill */}
            {client && (
              <div style={styles.clientPill}>
                <div style={{ ...styles.pillAvatar, backgroundColor: client.avatarColor }}>
                  {client.initials}
                </div>
                <div style={styles.pillInfo}>
                  <div style={styles.pillName}>{client.name}</div>
                  <div style={styles.pillMeta}>{client.policyCount} {client.policyCount === 1 ? 'policy' : 'policies'} · {client.coverage}</div>
                </div>
                <div style={{
                  ...styles.statusBadge,
                  ...statusColor(client.status),
                }}>
                  {client.status}
                </div>
              </div>
            )}

            <div style={styles.promptDesc}>{modeDesc}</div>

            <button
              className="btn-pressable"
              onClick={generate}
              style={styles.generateBtn}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#B36D48'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#C47F5A'}
            >
              <IconSparkle size={15} color="#FAF9F6" />
              Generate with AI
            </button>
          </div>
        )}

        {loading && (
          <div style={styles.loadingState}>
            <div style={styles.loadingAvatar}>AI</div>
            <div style={styles.loadingText}>
              <span className="typing-dots">
                <span /><span /><span />
              </span>
              <div style={styles.loadingLabel}>Generating {modeLabel.toLowerCase()}…</div>
            </div>
          </div>
        )}

        {error && (
          <div style={styles.errorBox}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="#C0392B" strokeWidth="1.5"/>
              <path d="M8 4.5V8.5" stroke="#C0392B" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="8" cy="11" r="0.75" fill="#C0392B"/>
            </svg>
            <span>{error}</span>
          </div>
        )}

        {generated && result && (
          <div style={styles.resultArea}>
            <div style={styles.resultToolbar}>
              <span style={styles.resultLabel}>{modeLabel}</span>
              <div style={styles.resultActions}>
                <button
                  style={styles.actionBtn}
                  onClick={generate}
                  title="Regenerate"
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F0EDE6'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F5F3EF'}
                >
                  <IconRefresh size={13} color="#6B6A63" />
                </button>
                <button
                  style={{
                    ...styles.actionBtn,
                    ...(copied ? styles.actionBtnCopied : {}),
                  }}
                  onClick={handleCopy}
                  title={copied ? 'Copied!' : 'Copy to clipboard'}
                  onMouseEnter={e => { if (!copied) e.currentTarget.style.backgroundColor = '#F0EDE6' }}
                  onMouseLeave={e => { if (!copied) e.currentTarget.style.backgroundColor = '#F5F3EF' }}
                >
                  <IconCopy size={13} color={copied ? '#2D6A4F' : '#6B6A63'} />
                  <span style={{ ...styles.actionBtnLabel, color: copied ? '#2D6A4F' : '#6B6A63' }}>
                    {copied ? 'Copied' : 'Copy'}
                  </span>
                </button>
                {mode === 'email' && (
                  <button
                    style={{
                      ...styles.actionBtn,
                      ...styles.gmailBtn,
                      ...(draftCreated ? styles.gmailBtnDone : {}),
                    }}
                    onClick={createGmailDraft}
                    disabled={draftLoading || Boolean(draftCreated)}
                    title={draftCreated ? 'Draft created in Gmail' : 'Create Gmail draft'}
                    onMouseEnter={e => {
                      if (!draftCreated && !draftLoading) e.currentTarget.style.backgroundColor = '#B36D48'
                    }}
                    onMouseLeave={e => {
                      if (!draftCreated && !draftLoading) e.currentTarget.style.backgroundColor = '#C47F5A'
                    }}
                  >
                    {draftCreated ? (
                      <IconCheck size={13} color="#2D6A4F" />
                    ) : (
                      <IconMail size={13} color="#FAF9F6" />
                    )}
                    <span style={{
                      ...styles.actionBtnLabel,
                      color: draftCreated ? '#2D6A4F' : '#FAF9F6',
                    }}>
                      {draftLoading ? 'Creating…' : draftCreated ? 'Drafted' : 'Gmail Draft'}
                    </span>
                  </button>
                )}
              </div>
            </div>
            {mode === 'email' && (
              <div style={styles.draftStatus}>
                {draftCreated && (
                  <div style={styles.draftSuccess}>
                    Draft created in Gmail for {draftCreated.to}.
                  </div>
                )}
                {draftError && (
                  <div style={styles.draftError}>
                    <span>{draftError}</span>
                    {connectUrl && (
                      <button
                        style={styles.connectBtn}
                        onClick={() => window.open(connectUrl, '_blank', 'noopener,noreferrer')}
                      >
                        Connect Gmail
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            <div style={styles.resultText}>{result}</div>
          </div>
        )}
      </div>
    </div>
  )
}

function statusColor(status) {
  if (status === 'Active') return { color: '#2D6A4F', backgroundColor: 'rgba(45,106,79,0.1)', borderColor: 'rgba(45,106,79,0.2)' }
  if (status === 'Review Due') return { color: '#C47F5A', backgroundColor: 'rgba(196,127,90,0.1)', borderColor: 'rgba(196,127,90,0.2)' }
  if (status === 'At Risk') return { color: '#D0342C', backgroundColor: 'rgba(208,52,44,0.08)', borderColor: 'rgba(208,52,44,0.2)' }
  return { color: '#6B6A63', backgroundColor: 'rgba(107,106,99,0.08)', borderColor: 'rgba(107,106,99,0.2)' }
}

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
    flexShrink: 0,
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

  closeBtn: {
    width: '32px',
    height: '32px',
    border: '1px solid #E8E6DF',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 150ms ease',
    flexShrink: 0,
    padding: 0,
  },

  body: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px 20px',
    display: 'flex',
    flexDirection: 'column',
  },

  promptArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },

  clientPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 16px',
    backgroundColor: '#F5F3EF',
    borderRadius: '12px',
    border: '1px solid #E8E6DF',
  },

  pillAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    color: '#FAF9F6',
    flexShrink: 0,
    letterSpacing: '0.02em',
  },

  pillInfo: {
    flex: 1,
    minWidth: 0,
  },

  pillName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '2px',
  },

  pillMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#6B6A63',
  },

  statusBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    padding: '3px 9px',
    borderRadius: '20px',
    border: '1px solid',
    flexShrink: 0,
  },

  promptDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
    lineHeight: '1.6',
  },

  generateBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    height: '44px',
    backgroundColor: '#C47F5A',
    color: '#FAF9F6',
    border: 'none',
    borderRadius: '10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
    letterSpacing: '0.01em',
  },

  loadingState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    flex: 1,
    padding: '40px 0',
  },

  loadingAvatar: {
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    backgroundColor: '#C47F5A',
    color: '#FFFFFF',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    letterSpacing: '0.03em',
  },

  loadingText: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },

  loadingLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
  },

  errorBox: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '14px 16px',
    backgroundColor: '#FEF2F0',
    border: '1px solid #FCCFC9',
    borderRadius: '10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#C0392B',
    lineHeight: '1.5',
  },

  resultArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0',
    flex: 1,
  },

  resultToolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px',
  },

  resultLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },

  resultActions: {
    display: 'flex',
    gap: '6px',
  },

  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 9px',
    border: '1px solid #E8E6DF',
    borderRadius: '7px',
    backgroundColor: '#F5F3EF',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
  },

  actionBtnCopied: {
    backgroundColor: 'rgba(45,106,79,0.08)',
    borderColor: 'rgba(45,106,79,0.2)',
  },

  gmailBtn: {
    backgroundColor: '#C47F5A',
    borderColor: '#C47F5A',
  },

  gmailBtnDone: {
    backgroundColor: 'rgba(45,106,79,0.08)',
    borderColor: 'rgba(45,106,79,0.2)',
    cursor: 'default',
  },

  actionBtnLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    transition: 'color 150ms ease',
  },

  draftStatus: {
    marginBottom: '10px',
  },

  draftSuccess: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#2D6A4F',
    backgroundColor: 'rgba(45,106,79,0.08)',
    border: '1px solid rgba(45,106,79,0.18)',
    borderRadius: '8px',
    padding: '9px 10px',
  },

  draftError: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#C0392B',
    backgroundColor: '#FEF2F0',
    border: '1px solid #FCCFC9',
    borderRadius: '8px',
    padding: '9px 10px',
  },

  connectBtn: {
    border: 'none',
    borderRadius: '7px',
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    padding: '6px 9px',
    cursor: 'pointer',
    flexShrink: 0,
  },

  resultText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13.5px',
    color: '#1A1A18',
    lineHeight: '1.7',
    whiteSpace: 'pre-wrap',
    backgroundColor: '#F5F3EF',
    border: '1px solid #E8E6DF',
    borderRadius: '12px',
    padding: '18px 20px',
    flex: 1,
    overflowY: 'auto',
  },
}
