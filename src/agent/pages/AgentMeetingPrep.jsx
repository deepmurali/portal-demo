/**
 * AgentMeetingPrep.jsx — AI meeting briefing generator for Marcus Webb
 *
 * When VITE_ANTHROPIC_API_KEY is set, generates Talking Points, Questions,
 * and Opportunities via Claude (claude-haiku-4-5). Client Snapshot and
 * Action Items are always pulled from live mockData.
 * Falls back to the built-in mock generator when no key is present.
 */

import { useState } from 'react'
import { IconAlertTriangle, IconCalendar, IconClipboard, IconCopy, IconMessageCircle, IconPencil, IconRefresh, IconSparkle, IconUser } from '../../components/icons'
import { clientsByAgent, policiesByClient, tasksByClient } from '../../data/mockData'

// ─────────────────────────────────────────────────────────────────────────────
// Real API helpers
// ─────────────────────────────────────────────────────────────────────────────

async function callAnthropicForBrief(client, meetingType, agentNotes, policies, tasks) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  const policyDetails = policies.map(p => `  • ${p.type}: ${p.coverage} (${p.status})`).join('\n') || '  • None on file'
  const taskDetails   = tasks.map(t => `  • ${t.description} — due ${t.dueDate}`).join('\n') || '  • None'

  const prompt = `You are Marcus Webb, a Financial Professional at Visionary Financial in Phoenix, AZ.
Prepare a pre-meeting brief for a ${meetingType} with ${client.name}.

CLIENT:
  Name: ${client.name} | Occupation: ${client.occupation} | Status: ${client.status}
  Last interaction: ${client.lastInteraction} | Next review: ${client.nextReview}
  Notes: ${client.notes || 'None'}

POLICIES:
${policyDetails}

OPEN TASKS:
${taskDetails}
${agentNotes ? `\nAGENT AGENDA: ${agentNotes}` : ''}

Respond with EXACTLY this structure (use these exact headers):

TALKING POINTS
1. [specific bullet]
2. [specific bullet]
3. [specific bullet]
4. [specific bullet]
5. [specific bullet]

QUESTIONS TO ASK
1. [question]
2. [question]
3. [question]
4. [question]

OPPORTUNITIES
• [Label]: [1-sentence detail]
• [Label]: [1-sentence detail]
• [Label]: [1-sentence detail]

Be specific to this client's actual policies and situation. No generic filler.`

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `API error ${res.status}`)
  }

  const data = await res.json()
  return parseAPIBrief(data.content?.[0]?.text ?? '')
}

function parseAPIBrief(text) {
  const sections = { talkingPoints: [], questions: [], opportunities: [] }

  const tpMatch  = text.match(/TALKING POINTS\s*([\s\S]*?)(?=QUESTIONS TO ASK|$)/i)
  const qMatch   = text.match(/QUESTIONS TO ASK\s*([\s\S]*?)(?=OPPORTUNITIES|$)/i)
  const oppMatch = text.match(/OPPORTUNITIES\s*([\s\S]*?)$/i)

  if (tpMatch)  sections.talkingPoints = tpMatch[1].trim().split('\n').filter(l => /^\d+\./.test(l.trim())).map(l => l.replace(/^\d+\.\s*/, '').trim())
  if (qMatch)   sections.questions     = qMatch[1].trim().split('\n').filter(l => /^\d+\./.test(l.trim())).map(l => l.replace(/^\d+\.\s*/, '').trim())
  if (oppMatch) sections.opportunities = oppMatch[1].trim().split('\n').filter(l => l.trim().startsWith('•')).map(l => {
    const parts = l.replace(/^•\s*/, '').split(':')
    return { label: parts[0]?.trim() || 'Opportunity', detail: parts.slice(1).join(':').trim() }
  })

  return sections
}

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────

const MY_CLIENTS = clientsByAgent('a-001')

const MEETING_TYPES = [
  'Annual Policy Review',
  'Discovery / Needs Assessment',
  'Policy Performance Review',
  'Follow-up Call',
  'New Product Introduction',
  'Retention & At-Risk Call',
]

// ─────────────────────────────────────────────────────────────────────────────
// Mock briefing generator
// ─────────────────────────────────────────────────────────────────────────────

function buildBrief(client, meetingType, meetingDate, agentNotes) {
  const first    = client.name.split(' ')[0]
  const policies = policiesByClient(client.id)
  const tasks    = tasksByClient(client.id).filter(t => !t.completed)
  const hasIUL   = policies.some(p => p.type === 'IUL')
  const hasWhole = policies.some(p => p.type === 'Whole Life')
  const hasTerm  = policies.some(p => p.type === 'Term Life')
  const hasAnnuity = policies.some(p => p.type === 'Fixed Annuity' || p.type === 'Annuity')
  const cashValuePolicies = policies.filter(p => p.cashValue)
  const isAtRisk   = client.status === 'At Risk'
  const isReviewDue = client.status === 'Review Due'
  const policyStr  = policies.map(p => `${p.type} (${p.coverage})`).join(', ')

  // ── Talking Points ──────────────────────────────────────────────────────────

  const talkingPoints = {
    'Annual Policy Review': [
      cashValuePolicies.length
        ? `Review cash value performance: ${cashValuePolicies.map(p => `${p.type} is at ${p.cashValue ? `$${p.cashValue.toLocaleString()}` : 'review pending'}`).join('; ')}`
        : `Review term coverage adequacy — ${client.totalCoverage} total in force since ${client.joinDate}`,
      `Beneficiary verification — confirm all designations are current and reflect ${first}'s wishes`,
      client.notes?.includes('mortgage')
        ? `Mortgage update — assess whether IUL contribution increase makes sense now`
        : client.notes?.includes('estate')
        ? `Estate planning discussion — review trust ownership and beneficiary structure`
        : `Life changes check — any income shifts, new dependents, or major purchases since ${client.lastInteraction}?`,
      hasTerm && !hasIUL
        ? `Term conversion window — explore converting term coverage to permanent before the deadline`
        : hasIUL
        ? `IUL performance: cap rates, floor protection, and illustrated vs. actual crediting`
        : `Coverage gap analysis — compare ${client.totalCoverage} against income replacement target`,
      `Review upcoming dates: next scheduled review ${client.nextReview}, and any policy anniversary milestones`,
    ],

    'Discovery / Needs Assessment': [
      `Introduce Visionary Financial's approach: holistic protection planning, not just product sales`,
      `Income replacement discovery — ${first}'s occupation (${client.occupation}) suggests ${client.occupation.toLowerCase().includes('owner') || client.occupation.toLowerCase().includes('contractor') ? 'business continuity and key-person considerations' : 'income protection through disability or life coverage'}`,
      `Family protection gap analysis — determine target coverage based on income, dependents, and liabilities`,
      `Timeline and goals: short-term protection needs vs. long-term wealth accumulation`,
      `Product education overview: Term for affordability, IUL for growth + protection, Whole Life for guaranteed permanence`,
    ],

    'Policy Performance Review': [
      cashValuePolicies.length
        ? `Deep dive on ${cashValuePolicies[0].type} cash value: current balance ${cashValuePolicies[0].cashValue ? `$${cashValuePolicies[0].cashValue.toLocaleString()}` : 'TBD'}, illustrated vs. actual performance`
        : `Review ${policies[0]?.type || 'current'} policy performance and premium allocation`,
      hasIUL
        ? `IUL crediting strategy: cap rate (currently 10%), floor (0%), and participation rate discussion`
        : hasWhole
        ? `Whole Life dividend update and accumulated paid-up additions review`
        : `Term coverage review — confirm coverage amount still adequate for current income level`,
      `Policy loan availability — explain cash value access options and any outstanding loans`,
      `Illustration update: run updated ledger showing current vs. projected performance at age 65, 70, and at death`,
      policies.length > 1
        ? `Portfolio coordination: how ${first}'s ${policies.length} policies work together as a unified strategy`
        : `Discuss layering strategy — adding a complementary product alongside existing coverage`,
    ],

    'Follow-up Call': [
      tasks.length
        ? `Address open action items: ${tasks.slice(0, 2).map(t => t.description).join('; ')}`
        : `Recap of last conversation (${client.lastInteraction}) and any outstanding items discussed`,
      `Confirm receipt of any documents, illustrations, or materials previously sent`,
      `Check in on any life changes since last contact — job, family, finances`,
      `Answer any questions ${first} has had time to think about since last meeting`,
      `Establish clear next steps and timeline for any pending decisions`,
    ],

    'New Product Introduction': [
      `Client profile fit: ${first}'s existing ${policyStr} creates a natural foundation for this addition`,
      hasIUL && !hasAnnuity
        ? `Fixed annuity opportunity: complements the IUL with guaranteed income in retirement`
        : !hasIUL && hasTerm
        ? `IUL introduction: offer growth + protection vs. pure term — walk through a sample illustration`
        : hasWhole
        ? `Premium financing strategy: explore leveraging ${first}'s ${client.occupation} income for advanced planning`
        : `Gap coverage: identify uncovered risk category (income, long-term care, or annuity income)`,
      `Present the 3-page illustration — highlight the numbers most relevant to ${first}'s stated goals`,
      `Address likely objections: cost, complexity, and timing — have ready answers for each`,
      `Propose a clear action step: sign an illustration, schedule a spouse meeting, or submit an application`,
    ],

    'Retention & At-Risk Call': [
      `Open with empathy — acknowledge the situation directly: "I noticed there was a missed payment and wanted to reach out personally"`,
      `Explain the stakes clearly: grace period ends ${client.nextReview}, coverage lapses without payment`,
      `Present options: reinstatement, reduced paid-up status, policy loan to cover premium, or payment plan`,
      `Uncover root cause — is this a temporary cash flow issue (business cycle, seasonal income) or a deeper budget challenge?`,
      `Commit to a resolution path before the call ends — don't leave it open-ended`,
    ],
  }

  // ── Questions to Ask ────────────────────────────────────────────────────────

  const baseQuestions = [
    `Has anything changed significantly in your life since we last spoke in ${client.lastInteraction}?`,
    `Are all your beneficiaries still current — any marriages, divorces, births, or deaths in the family?`,
    `On a scale of 1-10, how confident are you that your current coverage protects your family the way you intend?`,
  ]

  const specificQuestions = {
    'Annual Policy Review': [
      `Your next scheduled review is ${client.nextReview} — are there any goals or concerns you'd like to address before then?`,
      ...baseQuestions,
      `If something happened to you tomorrow, is there anything about your current coverage that would leave your family in a difficult position?`,
    ],
    'Discovery / Needs Assessment': [
      `What's your biggest financial concern right now — protecting your income, building wealth, or leaving a legacy?`,
      `Do you currently have any life insurance in place, or are we starting from scratch?`,
      `If you were to become disabled tomorrow, how long could your family sustain your current lifestyle?`,
      `What does "financial security" look like to you 10 and 20 years from now?`,
    ],
    'Policy Performance Review': [
      `Are you satisfied with the current performance of your ${policies[0]?.type || 'policy'}, or do you have any concerns?`,
      cashValuePolicies.length ? `Have you ever considered using your cash value — either as a loan or as supplemental retirement income?` : `Are you open to exploring how a cash-value component might fit into your overall financial plan?`,
      `Is your premium payment still comfortable in your budget, or would you like to explore adjustments?`,
      ...baseQuestions.slice(0, 2),
    ],
    'Follow-up Call': [
      `Did you have a chance to review the materials I sent over? Any questions after looking at them?`,
      `Has anything changed since we last spoke that might affect your coverage needs?`,
      ...baseQuestions,
      `What's your biggest hesitation — if any — about moving forward?`,
    ],
    'New Product Introduction': [
      `When you think about retirement income, what does your ideal picture look like?`,
      `Are you currently maximizing all your tax-advantaged options, or is there room for more?`,
      `If this product could solve one problem for you, what would you most want it to address?`,
      ...baseQuestions.slice(0, 2),
    ],
    'Retention & At-Risk Call': [
      `Can you help me understand what's been going on — I want to make sure I find the right solution for you?`,
      `Is this a temporary situation, or do we need to rethink your premium level longer-term?`,
      `If we can find a way to keep your coverage in force, is that something you want to do?`,
      `What would need to be true for you to feel confident about your policy going forward?`,
    ],
  }

  // ── Opportunities ───────────────────────────────────────────────────────────

  const opportunities = []

  if (hasTerm && !hasIUL && !hasWhole) {
    opportunities.push({
      label: 'Term → Permanent Conversion',
      detail: `${first} has term coverage but no permanent product. Conversion window is open — introduce IUL as a wealth-building complement.`,
    })
  }
  if (hasIUL && !hasAnnuity) {
    opportunities.push({
      label: 'Fixed Annuity Addition',
      detail: `${first}'s IUL handles growth; a fixed annuity would guarantee income floor in retirement. Relevant for ${client.occupation.toLowerCase().includes('physician') || client.occupation.toLowerCase().includes('engineer') || client.occupation.toLowerCase().includes('principal') ? 'high-income earners' : 'long-term planning clients'}.`,
    })
  }
  if (client.notes?.toLowerCase().includes('referral') || client.notes?.toLowerCase().includes('referred')) {
    opportunities.push({
      label: 'Referral Pipeline',
      detail: `${first} has referred clients before — mention the referral program and ask if there's anyone in their circle who could benefit from a conversation.`,
    })
  }
  if (client.notes?.toLowerCase().includes('spouse') || client.notes?.toLowerCase().includes('kids') || client.notes?.toLowerCase().includes('children')) {
    opportunities.push({
      label: 'Spouse / Family Coverage',
      detail: `Client notes mention a spouse or children. Explore coverage for family members — a spouse term or juvenile whole life may be a natural fit.`,
    })
  }
  if (client.occupation?.toLowerCase().includes('owner') || client.occupation?.toLowerCase().includes('contractor') || client.occupation?.toLowerCase().includes('director')) {
    opportunities.push({
      label: 'Business Coverage',
      detail: `${client.occupation} profile suggests potential for key-person coverage, buy-sell agreement funding, or business overhead protection.`,
    })
  }
  if (opportunities.length === 0) {
    opportunities.push({
      label: 'Coverage Review',
      detail: `Run an updated income replacement analysis — verify ${client.totalCoverage} in force still matches ${first}'s current income and liabilities.`,
    })
  }

  return {
    client,
    meetingType,
    meetingDate,
    agentNotes,
    policies,
    tasks,
    talkingPoints: talkingPoints[meetingType] ?? talkingPoints['Annual Policy Review'],
    questions: specificQuestions[meetingType] ?? specificQuestions['Annual Policy Review'],
    opportunities,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Brief output component
// ─────────────────────────────────────────────────────────────────────────────

function BriefOutput({ brief, loading, onRegenerate }) {
  const [copied, setCopied] = useState(false)

  function copyAll() {
    if (!brief) return
    const lines = [
      `MEETING BRIEF: ${brief.meetingType.toUpperCase()}`,
      `Client: ${brief.client.name}  |  Date: ${brief.meetingDate || 'TBD'}`,
      '',
      '── CLIENT SNAPSHOT ──',
      `Status: ${brief.client.status}  |  Coverage: ${brief.client.totalCoverage}  |  Premium: ${brief.client.monthlyPremium}/mo`,
      `Policies: ${brief.policies.map(p => `${p.type} (${p.coverage})`).join(', ')}`,
      `Last interaction: ${brief.client.lastInteraction}  |  Next review: ${brief.client.nextReview}`,
      '',
      '── TALKING POINTS ──',
      ...brief.talkingPoints.map((p, i) => `${i + 1}. ${p}`),
      '',
      '── QUESTIONS TO ASK ──',
      ...brief.questions.map((q, i) => `${i + 1}. ${q}`),
      '',
      '── OPPORTUNITIES ──',
      ...brief.opportunities.map(o => `• ${o.label}: ${o.detail}`),
      ...(brief.tasks.length ? ['', '── OPEN ACTION ITEMS ──', ...brief.tasks.map(t => `• ${t.description} (Due: ${t.dueDate})`)] : []),
      ...(brief.agentNotes ? ['', '── MY NOTES ──', brief.agentNotes] : []),
    ]
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (loading) return (
    <div style={s.outputCard}>
      <div style={s.outputHeader}>
        <span style={s.outputTitle}>Building your brief…</span>
        <div style={s.loadingDots}>
          {[0, 160, 320].map(d => <div key={d} style={{ ...s.dot, animationDelay: `${d}ms` }} />)}
        </div>
      </div>
      <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {[55, 80, 95, 70, 85, 60, 90, 75, 50, 88].map((w, i) => (
          <div key={i} style={{ ...s.skeleton, width: `${w}%`, animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
    </div>
  )

  if (!brief) return (
    <div style={s.outputCard}>
      <div style={s.emptyState}>
        <div style={{ opacity: 0.12, marginBottom: '16px', display: 'flex', justifyContent: 'center' }}><IconClipboard size={44} color="#9B9A93" /></div>
        <div style={s.emptyTitle}>Your meeting brief will appear here</div>
        <div style={s.emptySub}>
          Select a client and meeting type, then click Generate Brief for a personalized pre-meeting preparation guide.
        </div>
      </div>
    </div>
  )

  const { client, meetingType, meetingDate, talkingPoints, questions, opportunities, tasks, agentNotes } = brief

  return (
    <div style={s.outputCard}>
      {/* Header */}
      <div style={s.outputHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={s.aiPill}><IconSparkle size={11} color="#C47F5A" /> AI Brief</span>
          <div>
            <div style={s.briefTitle}>{client.name} — {meetingType}</div>
            {meetingDate && (
              <div style={s.briefDate}>
                <IconCalendar size={11} color="#9B9A93" /> {meetingDate}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button style={s.actionBtn} onClick={onRegenerate}>
            <IconRefresh size={13} color="#6B6A63" /> Regenerate
          </button>
          <button
            style={{ ...s.actionBtn, ...(copied ? s.actionBtnCopied : {}) }}
            onClick={copyAll}
          >
            <IconCopy size={13} color={copied ? '#2D6A4F' : '#6B6A63'} />
            {copied ? 'Copied!' : 'Copy Brief'}
          </button>
        </div>
      </div>

      <div style={s.briefBody}>

        {/* Snapshot */}
        <BriefSection title="Client Snapshot" icon={IconUser}>
          <div style={s.snapshotGrid}>
            <SnapItem label="Status">
              <span style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '600',
                color: client.status === 'Active' ? '#2D6A4F' : client.status === 'At Risk' ? '#D0342C' : '#C47F5A',
                backgroundColor: client.status === 'Active' ? 'rgba(45,106,79,0.1)' : client.status === 'At Risk' ? 'rgba(208,52,44,0.1)' : 'rgba(196,127,90,0.1)',
                borderRadius: '20px', padding: '2px 8px',
              }}>{client.status}</span>
            </SnapItem>
            <SnapItem label="Total Coverage">{client.totalCoverage}</SnapItem>
            <SnapItem label="Monthly Premium">{client.monthlyPremium}/mo</SnapItem>
            <SnapItem label="Last Contact">{client.lastInteraction}</SnapItem>
            <SnapItem label="Next Review">{client.nextReview}</SnapItem>
            <SnapItem label="Client Since">{client.joinDate}</SnapItem>
          </div>

          {brief.policies.length > 0 && (
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {brief.policies.map(p => (
                <div key={p.id} style={s.policyChip}>
                  <span style={{ ...s.policyBadge, backgroundColor: p.color || '#1A1A18' }}>{p.badge || p.type?.slice(0, 4).toUpperCase()}</span>
                  <span style={s.policyName}>{p.name}</span>
                  <span style={s.policyDetail}>{p.coverage}</span>
                  {p.cashValue && <span style={s.policyDetail}>· CV: ${p.cashValue.toLocaleString()}</span>}
                  <span style={{ ...s.policyStatus, color: p.status === 'Active' ? '#2D6A4F' : '#D0342C' }}>{p.status}</span>
                </div>
              ))}
            </div>
          )}

          {client.notes && (
            <div style={s.notesBox}>
              <span style={s.notesLabel}>Agent notes: </span>
              {client.notes}
            </div>
          )}
        </BriefSection>

        {/* Talking Points */}
        <BriefSection title="Talking Points" icon={IconMessageCircle}>
          <ol style={{ margin: 0, padding: '0 0 0 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {talkingPoints.map((pt, i) => (
              <li key={i} style={s.listItem}>{pt}</li>
            ))}
          </ol>
        </BriefSection>

        {/* Open Action Items */}
        {tasks.length > 0 && (
          <BriefSection title="Open Action Items" icon={IconAlertTriangle} accent="#D0342C">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {tasks.map(t => (
                <div key={t.id} style={s.taskItem}>
                  <div style={{ ...s.priorityDot, backgroundColor: t.priority === 'Urgent' ? '#D0342C' : t.priority === 'High' ? '#C47F5A' : '#9B9A93' }} />
                  <div style={{ flex: 1 }}>
                    <div style={s.taskDesc}>{t.description}</div>
                    <div style={s.taskDue}>Due {t.dueDate}</div>
                  </div>
                  <span style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: '10px', fontWeight: '700',
                    color: t.priority === 'Urgent' ? '#D0342C' : '#C47F5A',
                    backgroundColor: t.priority === 'Urgent' ? 'rgba(208,52,44,0.1)' : 'rgba(196,127,90,0.1)',
                    borderRadius: '4px', padding: '2px 6px',
                  }}>{t.priority}</span>
                </div>
              ))}
            </div>
          </BriefSection>
        )}

        {/* Questions to Ask */}
        <BriefSection title="Questions to Ask" icon={IconMessageCircle}>
          <ul style={{ margin: 0, padding: '0 0 0 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {questions.map((q, i) => (
              <li key={i} style={s.listItem}>{q}</li>
            ))}
          </ul>
        </BriefSection>

        {/* Opportunities */}
        <BriefSection title="Opportunities to Explore" icon={IconSparkle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {opportunities.map((o, i) => (
              <div key={i} style={s.oppItem}>
                <div style={s.oppLabel}>{o.label}</div>
                <div style={s.oppDetail}>{o.detail}</div>
              </div>
            ))}
          </div>
        </BriefSection>

        {/* Agent Notes */}
        {agentNotes?.trim() && (
          <BriefSection title="My Notes / Agenda" icon={IconPencil}>
            <p style={{ ...s.listItem, margin: 0 }}>{agentNotes.trim()}</p>
          </BriefSection>
        )}

      </div>
    </div>
  )
}

function BriefSection({ title, icon: Icon, accent, children }) {
  return (
    <div style={s.section}>
      <div style={{ ...s.sectionHeader, borderLeftColor: accent || '#C47F5A' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center' }}><Icon size={15} color={accent || '#C47F5A'} /></span>
        <span style={s.sectionTitle}>{title}</span>
      </div>
      {children}
    </div>
  )
}

function SnapItem({ label, children }) {
  return (
    <div style={s.snapItem}>
      <div style={s.snapLabel}>{label}</div>
      <div style={s.snapVal}>{children}</div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function AgentMeetingPrep() {
  const [clientId,    setClientId]    = useState(MY_CLIENTS[0]?.id ?? '')
  const [meetingType, setMeetingType] = useState(MEETING_TYPES[0])
  const [meetingDate, setMeetingDate] = useState('')
  const [agentNotes,  setAgentNotes]  = useState('')
  const [brief,       setBrief]       = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [history,     setHistory]     = useState([])

  const client    = MY_CLIENTS.find(c => c.id === clientId)
  const hasApiKey = !!import.meta.env.VITE_ANTHROPIC_API_KEY

  async function generate() {
    if (!client) return
    setLoading(true)
    setBrief(null)

    const policies = policiesByClient(client.id)
    const tasks    = tasksByClient(client.id).filter(t => !t.completed)

    let result = buildBrief(client, meetingType, meetingDate, agentNotes)

    if (hasApiKey) {
      try {
        const aiSections = await callAnthropicForBrief(client, meetingType, agentNotes, policies, tasks)
        if (aiSections.talkingPoints.length) result = { ...result, talkingPoints: aiSections.talkingPoints }
        if (aiSections.questions.length)     result = { ...result, questions: aiSections.questions }
        if (aiSections.opportunities.length) result = { ...result, opportunities: aiSections.opportunities }
      } catch {
        // silently fall back to mock on API error
      }
    } else {
      await new Promise(r => setTimeout(r, 800 + Math.random() * 500))
    }

    setBrief(result)
    setLoading(false)

    setHistory(prev => [
      { clientName: client.name, meetingType, ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), result },
      ...prev.slice(0, 2),
    ])
  }

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Meeting Prep</h1>
          <p style={s.pageSub}>AI-generated briefing before every client meeting — powered by live data</p>
        </div>
        <div style={s.aiChip}>
          <div style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hasApiKey ? '#2D6A4F' : '#9B9A93', flexShrink: 0 }} />
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: hasApiKey ? '#2D6A4F' : '#9B9A93' }}>
            {hasApiKey ? 'Live — Claude AI' : 'Demo mode'}
          </span>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div style={s.layout}>

        {/* ── LEFT: config ── */}
        <div style={s.configCard}>
          <div style={s.configTitle}>Meeting Details</div>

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
                {client.status}
                {' · '}{client.policyCount} polic{client.policyCount !== 1 ? 'ies' : 'y'}
                {' · '}{client.totalCoverage}
              </div>
            )}
          </div>

          {/* Meeting Type */}
          <div style={s.field}>
            <label style={s.label}>Meeting Type</label>
            <select value={meetingType} onChange={e => setMeetingType(e.target.value)} style={s.select}>
              {MEETING_TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Meeting Date */}
          <div style={s.field}>
            <label style={s.label}>Meeting Date <span style={s.optional}>(optional)</span></label>
            <input
              type="date"
              value={meetingDate}
              onChange={e => setMeetingDate(e.target.value)}
              style={s.select}
            />
          </div>

          {/* Agent Notes */}
          <div style={s.field}>
            <label style={s.label}>My Agenda / Notes <span style={s.optional}>(optional)</span></label>
            <textarea
              value={agentNotes}
              onChange={e => setAgentNotes(e.target.value)}
              placeholder="e.g. Bring indexed annuity illustration. Client wants to discuss IUL contribution increase."
              style={s.textarea}
              rows={3}
            />
          </div>

          {/* Generate */}
          <button
            style={{ ...s.generateBtn, opacity: loading ? 0.7 : 1 }}
            disabled={loading || !client}
            onClick={generate}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = '#b8734e' }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = '#C47F5A' }}
          >
            <IconSparkle size={15} color="#FAF9F6" />
            {loading ? 'Generating…' : 'Generate Brief'}
          </button>

          {/* Recent history */}
          {history.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <div style={s.historyLabel}>Recent Briefs</div>
              {history.map((h, i) => (
                <div
                  key={i}
                  style={s.historyItem}
                  onClick={() => setBrief(h.result)}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F5F3EF'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <div style={s.historyClient}>{h.clientName}</div>
                  <div style={s.historyType}>{h.meetingType}</div>
                  <div style={s.historyTs}>{h.ts}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: output ── */}
        <BriefOutput
          brief={brief}
          loading={loading}
          onRegenerate={generate}
        />

      </div>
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
  aiChip: {
    display: 'flex', alignItems: 'center', gap: '7px',
    backgroundColor: '#F5F3EF', borderRadius: '20px',
    padding: '5px 12px', border: '1px solid #E8E6DF',
  },

  layout: {
    display: 'grid', gridTemplateColumns: '310px 1fr',
    gap: '20px', alignItems: 'flex-start',
  },

  configCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '14px', padding: '22px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  configTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '15px', fontWeight: '600', color: '#1A1A18',
    marginBottom: '20px',
  },

  field:    { marginBottom: '16px' },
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
    transition: 'background-color 150ms ease', marginTop: '4px',
  },
  historyLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '700', letterSpacing: '0.07em',
    textTransform: 'uppercase', color: '#9B9A93', marginBottom: '8px',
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
    minHeight: '480px',
  },
  outputHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 20px', borderBottom: '1px solid #F0EDE6',
    backgroundColor: '#FDFCFA', flexShrink: 0, flexWrap: 'wrap', gap: '10px',
  },
  aiPill: {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600', color: '#C47F5A',
    backgroundColor: 'rgba(196,127,90,0.1)', borderRadius: '20px', padding: '3px 8px',
  },
  briefTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', fontWeight: '600', color: '#1A1A18',
  },
  briefDate: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#9B9A93', display: 'flex', alignItems: 'center', gap: '4px',
    marginTop: '2px',
  },
  actionBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#6B6A63',
    border: '1px solid #E8E6DF', backgroundColor: '#FFFFFF',
    borderRadius: '7px', padding: '5px 10px', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: '5px',
    transition: 'all 150ms ease',
  },
  actionBtnCopied: {
    color: '#2D6A4F', borderColor: 'rgba(45,106,79,0.3)',
    backgroundColor: 'rgba(45,106,79,0.08)',
  },

  briefBody: {
    overflowY: 'auto',
    maxHeight: 'calc(100vh - 260px)',
  },

  section: {
    padding: '18px 22px',
    borderBottom: '1px solid #F5F3EF',
  },
  sectionHeader: {
    display: 'flex', alignItems: 'center', gap: '8px',
    marginBottom: '14px', paddingLeft: '10px',
    borderLeft: '3px solid #C47F5A',
  },
  sectionTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '700', letterSpacing: '0.06em',
    textTransform: 'uppercase', color: '#1A1A18',
  },

  // Snapshot grid
  snapshotGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px', marginBottom: '4px',
  },
  snapItem: {
    backgroundColor: '#FAF9F6', borderRadius: '8px',
    padding: '8px 10px', border: '1px solid #F0EDE6',
  },
  snapLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600', color: '#9B9A93',
    letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '3px',
  },
  snapVal: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#1A1A18',
  },

  policyChip: {
    display: 'flex', alignItems: 'center', gap: '8px',
    backgroundColor: '#FAF9F6', borderRadius: '8px',
    padding: '8px 12px', border: '1px solid #F0EDE6',
  },
  policyBadge: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '9px', fontWeight: '700', color: '#FAF9F6',
    borderRadius: '4px', padding: '2px 5px', flexShrink: 0,
  },
  policyName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '500', color: '#1A1A18', flex: 1,
  },
  policyDetail: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#6B6A63',
  },
  policyStatus: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
  },

  notesBox: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#6B6A63', lineHeight: '1.5',
    backgroundColor: '#FDFCFA', borderRadius: '7px',
    padding: '10px 12px', border: '1px solid #F0EDE6',
    marginTop: '10px',
  },
  notesLabel: {
    fontWeight: '600', color: '#9B9A93',
  },

  listItem: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#2A2A27', lineHeight: '1.65',
  },

  // Task items
  taskItem: {
    display: 'flex', alignItems: 'flex-start', gap: '10px',
    backgroundColor: '#FAF9F6', borderRadius: '8px',
    padding: '10px 12px', border: '1px solid #F0EDE6',
  },
  priorityDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    flexShrink: 0, marginTop: '4px',
  },
  taskDesc: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#1A1A18', lineHeight: '1.4',
  },
  taskDue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#9B9A93', marginTop: '2px',
  },

  // Opportunity items
  oppItem: {
    padding: '10px 12px', borderRadius: '8px',
    backgroundColor: 'rgba(196,127,90,0.04)', border: '1px solid rgba(196,127,90,0.15)',
  },
  oppLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', fontWeight: '700', color: '#C47F5A', marginBottom: '4px',
  },
  oppDetail: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#2A2A27', lineHeight: '1.5',
  },

  // Loading
  loadingDots: { display: 'flex', gap: '5px', alignItems: 'center' },
  dot: {
    width: '6px', height: '6px', borderRadius: '50%',
    backgroundColor: '#C47F5A', opacity: 0.6,
    animation: 'bounce 1.2s ease-in-out infinite',
  },
  skeleton: {
    height: '12px', borderRadius: '6px',
    backgroundColor: '#F0EDE6',
    animation: 'shimmer 1.5s ease-in-out infinite',
  },

  // Empty
  emptyState: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '80px 40px', textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px', fontWeight: '500', color: '#6B6A63', marginBottom: '8px',
  },
  emptySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#9B9A93', lineHeight: '1.6', maxWidth: '360px',
  },
}
