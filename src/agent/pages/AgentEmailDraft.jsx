/**
 * AgentEmailDraft.jsx — AI-powered email drafting for Marcus Webb
 *
 * Real API path:
 *   POST https://api.anthropic.com/v1/messages  (claude-haiku-4-5)
 *   Requires header  anthropic-dangerous-direct-browser-access: true
 *   API key stored in localStorage key "vf_anthropic_key"
 *
 * Mock fallback:
 *   Activated when no API key is saved. Builds a rich, contextually
 *   relevant draft from live client data — policies, status, dates,
 *   notes — using the 8 built-in email type templates. Works perfectly
 *   for the demo without any configuration.
 */

import { useState } from 'react'
import { IconSparkle, IconCopy, IconRefresh, IconX } from '../../components/icons'
import { clientsByAgent, policiesByClient } from '../../data/mockData'

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────

const MY_CLIENTS = clientsByAgent('a-001')

const EMAIL_TYPES = [
  'Annual Review Invite',
  'Policy Update Notification',
  'Follow-up After Meeting',
  'Missed Premium / Grace Period',
  'Birthday & Milestone Outreach',
  'New Product Introduction',
  'Document Request',
  'Thank You / Welcome Note',
]

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'warm',         label: 'Warm & Personal' },
  { id: 'urgent',       label: 'Urgent / Action' },
]

const API_MODEL   = 'claude-haiku-4-5'
const STORAGE_KEY = 'vf_anthropic_key'

// ─────────────────────────────────────────────────────────────────────────────
// Mock draft generator — contextually rich, no API needed
// ─────────────────────────────────────────────────────────────────────────────

function buildMockDraft(client, emailType, tone, context, policies) {
  const first     = client.name.split(' ')[0]
  const policyStr = policies.length
    ? policies.map(p => `${p.type} (${p.coverage})`).join(' and ')
    : 'your current coverage'
  const isWarm    = tone === 'warm'
  const isUrgent  = tone === 'urgent'

  const greeting  = isWarm
    ? `Hi ${first},\n\nHope you're having a great week! `
    : `Dear ${first},\n\nI hope this message finds you well. `

  const closing = isWarm
    ? `Looking forward to connecting!\n\nWarmly,\nMarcus Webb\nVisionary Financial — (602) 555-0147`
    : `Please don't hesitate to reach out with any questions.\n\nBest regards,\nMarcus Webb\nVisionary Financial\n(602) 555-0147`

  const urgentClose = `Please respond at your earliest convenience — this is time-sensitive.\n\nRespectfully,\nMarcus Webb\nVisionary Financial — (602) 555-0147`

  const ctxNote = context?.trim()
    ? `\n\n${isWarm ? 'Also wanted to mention:' : 'Additional note:'} ${context.trim()}`
    : ''

  const templates = {
    'Annual Review Invite': {
      subject: `Annual Policy Review — ${client.name}`,
      body: `${greeting}As your financial professional at Visionary Financial, I'd like to schedule your annual policy review. This is a great opportunity to make sure your ${policyStr} ${policies.length > 1 ? 'continue to align' : 'continues to align'} with your goals as life evolves.\n\nYour next review is currently scheduled for ${client.nextReview}. I'd love to connect beforehand so we can prepare together and address any questions you may have.\n\nWould you be available for a 30-minute call in the coming weeks? I'm flexible with timing.${ctxNote}\n\n${closing}`,
    },
    'Policy Update Notification': {
      subject: `Important Update Regarding Your ${first.length < 8 ? first + "'s" : ''} Policy`,
      body: `${greeting}I'm reaching out with an update regarding your ${policyStr}. I want to make sure you have the most current information about your coverage and any recent changes that may affect your account.\n\nI recommend we connect briefly to review these details together and answer any questions you may have. Understanding your policy fully is important to me, and I want to ensure you feel completely confident in your coverage.${ctxNote}\n\n${closing}`,
    },
    'Follow-up After Meeting': {
      subject: `Great Connecting With You, ${first} — Next Steps`,
      body: `${greeting}Thank you so much for taking the time to meet with me recently. It was wonderful catching up and discussing your financial goals.\n\nAs a follow-up, I wanted to summarize the key points we discussed regarding your ${policyStr} and outline our agreed-upon next steps. I'll have the updated illustrations and materials ready for your review shortly.\n\nIn the meantime, please feel free to reach out if anything else comes to mind.${ctxNote}\n\n${closing}`,
    },
    'Missed Premium / Grace Period': {
      subject: isUrgent
        ? `URGENT: Action Required — Premium Payment for Your Policy`
        : `Friendly Reminder: Premium Payment Due`,
      body: isUrgent
        ? `Dear ${first},\n\nThis is an important notice regarding a missed premium payment on your policy. Your coverage is currently in a grace period, and prompt action is required to avoid a lapse.\n\nPlease contact me immediately so we can discuss your options and prevent any interruption to your ${policyStr}. I have several solutions available that can help.${ctxNote}\n\n${urgentClose}`
        : `${greeting}I wanted to reach out with a friendly reminder about a recent premium payment for your ${policyStr}. It looks like we may have missed a payment, and I want to make sure we address this promptly.\n\nGrace periods do apply, so there's no need to worry — but we should connect soon to get this resolved and ensure your coverage remains intact.${ctxNote}\n\n${closing}`,
    },
    'Birthday & Milestone Outreach': {
      subject: `Happy Birthday, ${first}! 🎉`,
      body: `${isWarm ? `Hi ${first},\n\nWishing you a wonderful birthday! ` : `Dear ${first},\n\nI wanted to take a moment to wish you a very happy birthday! `}It's a pleasure to be your financial professional at Visionary Financial, and milestones like this are a great reminder of why the protection and planning we have in place matters so much.\n\nYour ${policyStr} ${policies.length > 1 ? 'continue' : 'continues'} to work hard for you and your loved ones. If you've had any life changes recently — a new goal, a big purchase, or a family milestone — I'd love to hear about it and make sure your coverage still fits your needs.${ctxNote}\n\n${isWarm ? `Have an amazing day!\n\nWarmly,\nMarcus Webb\nVisionary Financial — (602) 555-0147` : closing}`,
    },
    'New Product Introduction': {
      subject: `Exciting New Coverage Option — Thought of You, ${first}`,
      body: `${greeting}I've been thinking about you lately because a new product offering just became available at Visionary Financial that I believe could be a strong complement to your ${policyStr}.\n\nBased on your current coverage profile and the goals we've discussed, this could offer meaningful additional protection or growth potential. I'd love to walk you through the details — it'll only take about 20 minutes and could be very worthwhile.\n\nWould you have time for a brief call this week or next?${ctxNote}\n\n${closing}`,
    },
    'Document Request': {
      subject: `Quick Action Needed: Document Request for Your File`,
      body: `${greeting}I'm reaching out because we need a few documents on file to keep your coverage current and ensure everything is in order with your ${policyStr}.\n\nTypically, these requests take only a few minutes to fulfill. If you can reply to this email with the requested documents or let me know a good time to connect, I'll walk you through the process quickly.\n\nYour prompt attention helps us keep your account up to date and fully protected.${ctxNote}\n\n${closing}`,
    },
    'Thank You / Welcome Note': {
      subject: `Welcome to Visionary Financial, ${first}!`,
      body: `${greeting}${isWarm ? "I'm so thrilled" : 'I am delighted'} to welcome you to the Visionary Financial family! It was a genuine pleasure speaking with you, and I look forward to being your dedicated financial professional.\n\nYour ${policyStr} ${policies.length > 1 ? 'are' : 'is'} now active, and you're in great hands. Over the coming weeks, I'll be reaching out to make sure you're settled in and to answer any questions that arise as you get familiar with your coverage.\n\nPlease know that my door — and inbox — are always open. This is just the beginning of what I hope will be a long and rewarding relationship.${ctxNote}\n\n${isWarm ? `So glad to have you with us!\n\nWarmly,\nMarcus Webb\nVisionary Financial — (602) 555-0147` : closing}`,
    },
  }

  return templates[emailType] ?? {
    subject: `Reaching Out — ${client.name}`,
    body: `${greeting}I wanted to reach out and connect with you regarding your ${policyStr}. Please let me know a good time to talk.${ctxNote}\n\n${closing}`,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Build the API prompt
// ─────────────────────────────────────────────────────────────────────────────

function buildPrompt(client, emailType, tone, context, policies) {
  const policyDetails = policies.length
    ? policies.map(p => `  • ${p.type}: ${p.coverage} — ${p.premium}/mo (${p.status})`).join('\n')
    : '  • No active policies on file'

  const toneGuide = {
    professional: 'Professional and clear — polished business tone, concise structure.',
    warm:         'Warm and personal — friendly, relationship-first, slightly casual.',
    urgent:       'Direct and urgent — emphasize time-sensitivity, clear call-to-action.',
  }[tone]

  return `You are Marcus Webb, a Financial Professional at Visionary Financial in Phoenix, AZ.

Draft a ${emailType} email to ${client.name}.

CLIENT PROFILE:
  Name: ${client.name}
  Occupation: ${client.occupation}
  Status: ${client.status}
  Last interaction: ${client.lastInteraction}
  Next review: ${client.nextReview}
  Agent notes: ${client.notes || 'None'}

ACTIVE POLICIES:
${policyDetails}

TONE: ${toneGuide}
${context ? `\nADDITIONAL CONTEXT FROM AGENT:\n${context}` : ''}

INSTRUCTIONS:
• Write a complete, ready-to-send email (no placeholders like [Name] or [Date])
• Keep it under 180 words
• Start with a warm but appropriate greeting
• Be specific about the client's actual policies and situation
• Include a clear call to action
• End with a sign-off as Marcus Webb, Visionary Financial, (602) 555-0147
• Format: first line is the subject as "Subject: ..." then a blank line then the email body`
}

// ─────────────────────────────────────────────────────────────────────────────
// Real API call
// ─────────────────────────────────────────────────────────────────────────────

async function callAnthropicAPI(apiKey, prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: API_MODEL,
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `API error ${res.status}`)
  }

  const data = await res.json()
  return data.content?.[0]?.text ?? ''
}

// ─────────────────────────────────────────────────────────────────────────────
// Parse API response → { subject, body }
// ─────────────────────────────────────────────────────────────────────────────

function parseResponse(text) {
  const lines   = text.trim().split('\n')
  const subjIdx = lines.findIndex(l => l.toLowerCase().startsWith('subject:'))

  if (subjIdx >= 0) {
    const subject = lines[subjIdx].replace(/^subject:\s*/i, '').trim()
    const body    = lines.slice(subjIdx + 1).join('\n').replace(/^\s*\n/, '').trim()
    return { subject, body }
  }

  return { subject: 'Follow-up from Marcus Webb', body: text.trim() }
}

// ─────────────────────────────────────────────────────────────────────────────
// API Key Settings Modal
// ─────────────────────────────────────────────────────────────────────────────

function ApiKeyModal({ currentKey, onSave, onClose }) {
  const [val, setVal] = useState(currentKey || '')

  return (
    <>
      <div style={s.backdrop} onClick={onClose} />
      <div style={s.modal}>
        <div style={s.modalHeader}>
          <span style={s.modalTitle}>Anthropic API Key</span>
          <button style={s.iconBtn} onClick={onClose}>
            <IconX size={14} color="#6B6A63" />
          </button>
        </div>

        <div style={{ padding: '20px 22px' }}>
          <p style={s.modalNote}>
            Your API key is stored locally in your browser and never sent anywhere except directly to Anthropic's API.
            Without a key, the demo mode generates realistic drafts from client data.
          </p>

          <label style={s.label}>API Key</label>
          <input
            type="password"
            value={val}
            onChange={e => setVal(e.target.value)}
            placeholder="sk-ant-..."
            style={s.input}
            autoComplete="off"
          />

          <div style={{ marginTop: '6px' }}>
            <span style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: '12px',
              color: currentKey ? '#2D6A4F' : '#9B9A93',
            }}>
              {currentKey ? '✓ API key saved — live Claude drafts enabled' : '○ No key — demo mode active'}
            </span>
          </div>
        </div>

        <div style={s.modalFooter}>
          {currentKey && (
            <button style={s.dangerBtn} onClick={() => { onSave(''); onClose() }}>
              Clear Key
            </button>
          )}
          <div style={{ flex: 1 }} />
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            style={{ ...s.primaryBtn, opacity: val.trim() ? 1 : 0.5 }}
            disabled={!val.trim()}
            onClick={() => { onSave(val.trim()); onClose() }}
            onMouseEnter={e => { if (val.trim()) e.currentTarget.style.backgroundColor = '#b8734e' }}
            onMouseLeave={e => { if (val.trim()) e.currentTarget.style.backgroundColor = '#C47F5A' }}
          >
            Save Key
          </button>
        </div>
      </div>
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Draft output panel
// ─────────────────────────────────────────────────────────────────────────────

function DraftOutput({ draft, loading, error, onRegenerate, onSaveToDrafts }) {
  const [copied,   setCopied]   = useState(false)
  const [editing,  setEditing]  = useState(false)
  const [subject,  setSubject]  = useState(draft?.subject ?? '')
  const [body,     setBody]     = useState(draft?.body ?? '')

  // Sync when draft changes (new generation)
  if (draft && !editing) {
    if (draft.subject !== subject) setSubject(draft.subject)
    if (draft.body    !== body)    setBody(draft.body)
  }

  function copyAll() {
    const text = `Subject: ${subject}\n\n${body}`
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (loading) return (
    <div style={s.outputCard}>
      <div style={s.outputHeader}>
        <span style={s.outputTitle}>Generating draft…</span>
        <div style={s.loadingDots}>
          <div style={{ ...s.dot, animationDelay: '0ms' }} />
          <div style={{ ...s.dot, animationDelay: '160ms' }} />
          <div style={{ ...s.dot, animationDelay: '320ms' }} />
        </div>
      </div>
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[90, 75, 100, 80, 60, 88, 70].map((w, i) => (
          <div key={i} style={{ ...s.skeleton, width: `${w}%`, animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
    </div>
  )

  if (error) return (
    <div style={s.outputCard}>
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <div style={{ fontSize: '24px', marginBottom: '12px' }}>⚠️</div>
        <div style={s.errorTitle}>Generation failed</div>
        <div style={s.errorMsg}>{error}</div>
        <button style={{ ...s.primaryBtn, marginTop: '16px' }} onClick={onRegenerate}>
          Try Again
        </button>
      </div>
    </div>
  )

  if (!draft) return (
    <div style={s.outputCard}>
      <div style={s.emptyOutput}>
        <div style={{ fontSize: '40px', opacity: 0.15, marginBottom: '16px' }}>✉</div>
        <div style={s.emptyTitle}>Your draft will appear here</div>
        <div style={s.emptySub}>
          Configure your email and click Generate Draft to create a personalized email using Claude AI.
        </div>
      </div>
    </div>
  )

  return (
    <div style={s.outputCard}>
      {/* Output header */}
      <div style={s.outputHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={s.aiPill}>
            <IconSparkle size={11} color="#C47F5A" /> AI Draft
          </span>
          <span style={s.outputTitle}>Ready to Send</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            style={{ ...s.actionBtn, ...(editing ? s.actionBtnActive : {}) }}
            onClick={() => setEditing(x => !x)}
          >
            {editing ? 'Done Editing' : 'Edit'}
          </button>
          <button style={s.actionBtn} onClick={onRegenerate}>
            <IconRefresh size={13} color="#6B6A63" /> Regenerate
          </button>
          <button
            style={{ ...s.actionBtn, ...(copied ? s.actionBtnCopied : {}) }}
            onClick={copyAll}
          >
            <IconCopy size={13} color={copied ? '#2D6A4F' : '#6B6A63'} />
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Subject */}
      <div style={s.subjectRow}>
        <span style={s.subjectLabel}>Subject:</span>
        {editing ? (
          <input
            value={subject}
            onChange={e => setSubject(e.target.value)}
            style={s.subjectInput}
          />
        ) : (
          <span style={s.subjectText}>{subject}</span>
        )}
      </div>

      <div style={s.bodyDivider} />

      {/* Body */}
      {editing ? (
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          style={s.bodyTextarea}
        />
      ) : (
        <pre style={s.bodyText}>{body}</pre>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function AgentEmailDraft() {
  const [clientId,    setClientId]    = useState(MY_CLIENTS[0]?.id ?? '')
  const [emailType,   setEmailType]   = useState(EMAIL_TYPES[0])
  const [tone,        setTone]        = useState('professional')
  const [context,     setContext]     = useState('')
  const [draft,       setDraft]       = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState(null)
  const [apiKey,      setApiKey]      = useState(() => localStorage.getItem(STORAGE_KEY) || '')
  const [showApiKey,  setShowApiKey]  = useState(false)
  // Recent drafts (up to 3)
  const [history,     setHistory]     = useState([])

  const client   = MY_CLIENTS.find(c => c.id === clientId)
  const policies = client ? policiesByClient(client.id) : []

  function saveApiKey(key) {
    setApiKey(key)
    if (key) localStorage.setItem(STORAGE_KEY, key)
    else     localStorage.removeItem(STORAGE_KEY)
  }

  async function generate() {
    if (!client) return
    setLoading(true)
    setError(null)
    setDraft(null)

    try {
      let result

      if (apiKey) {
        // Real API
        const prompt = buildPrompt(client, emailType, tone, context, policies)
        const text   = await callAnthropicAPI(apiKey, prompt)
        result = parseResponse(text)
      } else {
        // Mock fallback — slight delay for realism
        await new Promise(r => setTimeout(r, 900 + Math.random() * 600))
        result = buildMockDraft(client, emailType, tone, context, policies)
      }

      setDraft(result)
      setHistory(prev => [
        { ...result, client: client.name, type: emailType, ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ...prev.slice(0, 2),
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>

      {/* ── Page header ── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>AI Email Drafts</h1>
          <p style={s.pageSub}>Generate personalized client emails — powered by Claude</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* API mode indicator */}
          <div style={s.modeChip}>
            <div style={{
              width: '7px', height: '7px', borderRadius: '50%',
              backgroundColor: apiKey ? '#2D6A4F' : '#9B9A93',
              boxShadow: apiKey ? '0 0 0 2px rgba(45,106,79,0.2)' : 'none',
            }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: apiKey ? '#2D6A4F' : '#9B9A93' }}>
              {apiKey ? 'Live — Claude AI' : 'Demo mode'}
            </span>
          </div>
          <button
            style={s.settingsBtn}
            onClick={() => setShowApiKey(true)}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#C47F5A'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#E8E6DF'}
          >
            ⚙ API Settings
          </button>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div style={s.layout}>

        {/* ── LEFT: configuration ── */}
        <div style={s.configCard}>
          <div style={s.configTitle}>Configure Email</div>

          {/* Client */}
          <div style={s.field}>
            <label style={s.label}>Client</label>
            <select value={clientId} onChange={e => setClientId(e.target.value)} style={s.select}>
              {MY_CLIENTS.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {client && (
              <div style={s.clientHint}>
                {client.status === 'Active' ? '● Active' : client.status === 'Review Due' ? '◐ Review Due' : '○ At Risk'}
                {' · '}{policies.length} polic{policies.length !== 1 ? 'ies' : 'y'}
                {' · '}{client.totalCoverage} coverage
              </div>
            )}
          </div>

          {/* Email Type */}
          <div style={s.field}>
            <label style={s.label}>Email Type</label>
            <select value={emailType} onChange={e => setEmailType(e.target.value)} style={s.select}>
              {EMAIL_TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Tone */}
          <div style={s.field}>
            <label style={s.label}>Tone</label>
            <div style={s.toneRow}>
              {TONES.map(t => (
                <button
                  key={t.id}
                  style={{ ...s.toneBtn, ...(tone === t.id ? s.toneBtnActive : {}) }}
                  onClick={() => setTone(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Context */}
          <div style={s.field}>
            <label style={s.label}>Additional Context <span style={s.optional}>(optional)</span></label>
            <textarea
              value={context}
              onChange={e => setContext(e.target.value)}
              placeholder="e.g. Mention the new indexed annuity product. Client asked about increasing IUL contribution."
              style={s.textarea}
              rows={3}
            />
          </div>

          {/* Generate button */}
          <button
            style={{ ...s.generateBtn, opacity: loading ? 0.7 : 1 }}
            disabled={loading || !client}
            onClick={generate}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = '#b8734e' }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = '#C47F5A' }}
          >
            <IconSparkle size={15} color="#FAF9F6" />
            {loading ? 'Generating…' : 'Generate Draft'}
          </button>

          {/* Recent history */}
          {history.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <div style={s.historyLabel}>Recent Drafts</div>
              {history.map((h, i) => (
                <div
                  key={i}
                  style={s.historyItem}
                  onClick={() => setDraft({ subject: h.subject, body: h.body })}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F5F3EF'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <div style={s.historyClient}>{h.client}</div>
                  <div style={s.historyType}>{h.type}</div>
                  <div style={s.historyTs}>{h.ts}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: draft output ── */}
        <DraftOutput
          draft={draft}
          loading={loading}
          error={error}
          onRegenerate={generate}
        />
      </div>

      {/* API Key modal */}
      {showApiKey && (
        <ApiKeyModal
          currentKey={apiKey}
          onSave={saveApiKey}
          onClose={() => setShowApiKey(false)}
        />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '1100px' },

  pageHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '28px',
  },
  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px', fontWeight: '600', color: '#1A1A18',
    letterSpacing: '-0.02em', marginBottom: '6px',
  },
  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#6B6A63',
  },
  modeChip: {
    display: 'flex', alignItems: 'center', gap: '6px',
    backgroundColor: '#F5F3EF', borderRadius: '20px',
    padding: '5px 11px', border: '1px solid #E8E6DF',
  },
  settingsBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#6B6A63',
    border: '1px solid #E8E6DF', backgroundColor: '#FFFFFF',
    borderRadius: '8px', padding: '7px 14px',
    cursor: 'pointer', transition: 'border-color 150ms ease',
  },

  layout: {
    display: 'grid', gridTemplateColumns: '320px 1fr',
    gap: '20px', alignItems: 'flex-start',
  },

  // Config card
  configCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '14px', padding: '22px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  configTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '15px', fontWeight: '600', color: '#1A1A18',
    marginBottom: '20px', letterSpacing: '-0.01em',
  },

  field: { marginBottom: '16px' },
  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '700', letterSpacing: '0.07em',
    textTransform: 'uppercase', color: '#6B6A63',
    display: 'block', marginBottom: '6px',
  },
  optional: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '400', letterSpacing: '0',
    textTransform: 'none', color: '#9B9A93',
  },
  select: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#1A1A18',
    backgroundColor: '#FAF9F6', border: '1px solid #E8E6DF',
    borderRadius: '8px', padding: '8px 10px', outline: 'none', cursor: 'pointer',
  },
  clientHint: {
    fontFamily: "'DM Mono', monospace", fontSize: '10px',
    color: '#9B9A93', marginTop: '5px',
  },
  toneRow: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  toneBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#6B6A63',
    border: '1px solid #E8E6DF', backgroundColor: '#FFFFFF',
    borderRadius: '20px', padding: '5px 11px',
    cursor: 'pointer', transition: 'all 150ms ease', whiteSpace: 'nowrap',
  },
  toneBtnActive: {
    color: '#C47F5A', borderColor: '#C47F5A',
    backgroundColor: 'rgba(196,127,90,0.08)',
    fontWeight: '600',
  },
  textarea: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#1A1A18',
    backgroundColor: '#FAF9F6', border: '1px solid #E8E6DF',
    borderRadius: '8px', padding: '9px 11px', outline: 'none',
    resize: 'vertical', lineHeight: '1.5',
  },
  generateBtn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '7px', padding: '11px 0',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600',
    color: '#FAF9F6', backgroundColor: '#C47F5A',
    border: 'none', borderRadius: '9px', cursor: 'pointer',
    transition: 'background-color 150ms ease',
    marginTop: '4px',
  },
  historyLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600', letterSpacing: '0.07em',
    textTransform: 'uppercase', color: '#9B9A93',
    marginBottom: '8px',
  },
  historyItem: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '8px 10px', borderRadius: '7px', cursor: 'pointer',
    transition: 'background-color 100ms ease',
  },
  historyClient: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#1A1A18', flex: '0 0 auto',
  },
  historyType: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#9B9A93', flex: 1,
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  historyTs: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px', color: '#C5C3BB', flexShrink: 0,
  },

  // Output card
  outputCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '14px', overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    minHeight: '420px', display: 'flex', flexDirection: 'column',
  },
  outputHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 20px', borderBottom: '1px solid #F0EDE6',
    backgroundColor: '#FDFCFA', flexShrink: 0,
  },
  outputTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#1A1A18',
  },
  aiPill: {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600', color: '#C47F5A',
    backgroundColor: 'rgba(196,127,90,0.1)', borderRadius: '20px',
    padding: '3px 8px',
  },
  actionBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#6B6A63',
    border: '1px solid #E8E6DF', backgroundColor: '#FFFFFF',
    borderRadius: '7px', padding: '5px 10px', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: '5px',
    transition: 'all 150ms ease',
  },
  actionBtnActive: {
    color: '#C47F5A', borderColor: 'rgba(196,127,90,0.4)',
    backgroundColor: 'rgba(196,127,90,0.06)',
  },
  actionBtnCopied: {
    color: '#2D6A4F', borderColor: 'rgba(45,106,79,0.3)',
    backgroundColor: 'rgba(45,106,79,0.08)',
  },
  subjectRow: {
    display: 'flex', alignItems: 'flex-start', gap: '10px',
    padding: '14px 20px', borderBottom: '1px solid #F0EDE6',
    backgroundColor: '#FDFCFA', flexShrink: 0,
  },
  subjectLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '600', color: '#9B9A93',
    whiteSpace: 'nowrap', paddingTop: '1px',
  },
  subjectText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', fontWeight: '500', color: '#1A1A18',
    lineHeight: '1.4',
  },
  subjectInput: {
    flex: 1, fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', fontWeight: '500', color: '#1A1A18',
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '6px', padding: '4px 8px', outline: 'none',
  },
  bodyDivider: { borderTop: '1px solid #F0EDE6' },
  bodyText: {
    flex: 1, fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#2A2A27', lineHeight: '1.75',
    padding: '20px', margin: 0,
    whiteSpace: 'pre-wrap', wordBreak: 'break-word',
    overflowY: 'auto',
  },
  bodyTextarea: {
    flex: 1, width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#2A2A27', lineHeight: '1.75',
    padding: '20px', border: 'none', outline: 'none',
    resize: 'none', minHeight: '300px',
    backgroundColor: '#FFFFFF',
  },

  // Loading skeleton
  loadingDots: { display: 'flex', gap: '5px', alignItems: 'center' },
  dot: {
    width: '6px', height: '6px', borderRadius: '50%',
    backgroundColor: '#C47F5A', opacity: 0.6,
    animation: 'bounce 1.2s ease-in-out infinite',
  },
  skeleton: {
    height: '13px', borderRadius: '6px',
    backgroundColor: '#F0EDE6',
    animation: 'shimmer 1.5s ease-in-out infinite',
  },

  // Empty state
  emptyOutput: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '60px 40px', textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', fontWeight: '500', color: '#6B6A63', marginBottom: '8px',
  },
  emptySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#9B9A93', lineHeight: '1.6', maxWidth: '340px',
  },

  // Error
  errorTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', fontWeight: '500', color: '#D0342C', marginBottom: '6px',
  },
  errorMsg: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px', color: '#9B9A93',
  },

  // Modal
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 299,
    backgroundColor: 'rgba(26,26,24,0.4)',
    backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
  },
  modal: {
    position: 'fixed', top: '50%', left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 300, width: '480px',
    backgroundColor: '#FFFFFF', borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
  },
  modalHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 22px', borderBottom: '1px solid #E8E6DF',
  },
  modalTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '17px', fontWeight: '600', color: '#1A1A18',
  },
  iconBtn: {
    width: '28px', height: '28px', borderRadius: '50%',
    border: '1px solid #E8E6DF', backgroundColor: '#FFFFFF',
    cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  modalNote: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#6B6A63', lineHeight: '1.5',
    marginBottom: '16px',
  },
  input: {
    width: '100%', boxSizing: 'border-box',
    fontFamily: "'DM Mono', monospace", fontSize: '13px', color: '#1A1A18',
    backgroundColor: '#FAF9F6', border: '1px solid #E8E6DF',
    borderRadius: '8px', padding: '9px 11px', outline: 'none',
  },
  modalFooter: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '16px 22px', borderTop: '1px solid #E8E6DF',
  },
  dangerBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#D0342C',
    border: '1px solid rgba(208,52,44,0.3)', backgroundColor: '#FFFFFF',
    borderRadius: '8px', padding: '8px 14px', cursor: 'pointer',
  },
  cancelBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#6B6A63',
    border: '1px solid #E8E6DF', backgroundColor: '#FFFFFF',
    borderRadius: '8px', padding: '8px 16px', cursor: 'pointer',
  },
  primaryBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600',
    color: '#FAF9F6', backgroundColor: '#C47F5A',
    border: 'none', borderRadius: '8px', padding: '8px 16px',
    cursor: 'pointer', transition: 'background-color 150ms ease',
  },
}
