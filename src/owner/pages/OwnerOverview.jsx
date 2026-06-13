/**
 * OwnerOverview.jsx — Sarah Mitchell's command center home page.
 * KPI bar · Agent performance table · Alerts panel · Activity feed · Quick actions
 */

import { useState } from 'react'
import {
  AGENTS, CLIENTS, POLICIES, TASKS, LEADS, MESSAGES, ACTIVITY_LOG, TRAINING,
  FIRM_STATS, clientsByAgent, policiesByClient, tasksByAgent, leadsByAgent,
} from '../../data/mockData'
import {
  IconBriefcase,
  IconCheck,
  IconInbox,
  IconMail,
  IconSparkle,
  IconUser,
} from '../../components/icons'

// ─────────────────────────────────────────────────────────────────────────────
// Computed agent performance stats (called once, not in render loop)
// ─────────────────────────────────────────────────────────────────────────────

const TRAINING_MAP = Object.fromEntries(
  TRAINING.trainees.map(trainee => [
    trainee.id,
    {
      completed: trainee.progress.filter(progress => progress.completed).length,
      total: trainee.progress.length,
      status: trainee.status,
    },
  ]),
)

const TOTAL_AGENT_SEATS = AGENTS.length

const AGENT_PERF = AGENTS.map(agent => {
  const clients  = clientsByAgent(agent.id)
  const policies = clients.flatMap(c => policiesByClient(c.id))
  const tasks    = tasksByAgent(agent.id)
  const leads    = leadsByAgent(agent.id)
  const pipelineLeads = leads.filter(l => !['Closed Won', 'Closed Lost'].includes(l.status))
  const completedThisMonth = tasks.filter(t => t.completed).length
  const training = TRAINING_MAP[agent.id] || {
    completed: 0,
    total: TRAINING.milestones.length,
    status: agent.reserved ? 'Reserved' : 'On Track',
  }
  const pct = agent.q2Target > 0 ? Math.round((agent.q2Actual / agent.q2Target) * 100) : 0

  return {
    ...agent,
    clientCount:  clients.length,
    policyCount:  policies.length,
    pipelineLeads: pipelineLeads.length,
    completedTasks: completedThisMonth,
    training,
    q2Pct: pct,
    q2Label: agent.reserved
      ? 'Reserved slot'
      : `$${(agent.q2Actual / 1000).toFixed(0)}k / $${(agent.q2Target / 1000).toFixed(0)}k`,
    q2Status: agent.q2Target === 0 ? 'reserved' : pct >= 100 ? 'ahead' : pct >= 80 ? 'near' : 'behind',
  }
})

// Alerts derived from data
const ALERTS = [
  { id: 'al-1', level: 'urgent', label: 'Policy at risk', text: 'James Hartley — TL-2023-0288 grace period ends Jun 18', action: 'View client', clientId: 'c-004' },
  { id: 'al-2', level: 'urgent', label: 'Review overdue', text: 'Priya Nair — annual review should have been Jun 1', action: 'View task', clientId: 'c-003' },
  { id: 'al-3', level: 'urgent', label: 'Review overdue', text: 'Ling Zhao — last review April 2025, overdue', action: 'View task', clientId: 'c-007' },
  { id: 'al-4', level: 'warning', label: 'Lead stale (13 days)', text: 'Omar Khalil — no contact since May 25', action: 'View lead', leadId: 'l-003' },
  { id: 'al-5', level: 'warning', label: 'Lead stale (8 days)', text: 'Cynthia Torres — no contact since May 30', action: 'View lead', leadId: 'l-004' },
  { id: 'al-6', level: 'info', label: 'Training behind', text: 'Terrence Obi — compliance exam overdue', action: 'View training', agentId: 'a-003' },
]

// ─────────────────────────────────────────────────────────────────────────────
// KPI Card
// ─────────────────────────────────────────────────────────────────────────────

function KPICard({ label, value, sub, accentColor = '#0F172A', trend }) {
  return (
    <div style={s.kpiCard}>
      <div style={{ ...s.kpiAccent, backgroundColor: accentColor }} />
      <div style={s.kpiLabel}>{label}</div>
      <div style={{ ...s.kpiValue, color: accentColor === '#D0342C' ? '#D0342C' : '#0F172A' }}>
        {value}
      </div>
      {sub && <div style={s.kpiSub}>{sub}</div>}
      {trend && (
        <div style={{
          ...s.kpiTrend,
          color: trend.startsWith('+') ? '#0EA5E9' : '#D0342C',
          backgroundColor: trend.startsWith('+') ? 'rgba(14,165,233,0.08)' : 'rgba(208,52,44,0.08)',
        }}>
          {trend}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Agent row
// ─────────────────────────────────────────────────────────────────────────────

function AgentRow({ agent, isLast }) {
  const [hovered, setHovered] = useState(false)
  const barColor = agent.q2Status === 'ahead'
    ? '#0EA5E9'
    : agent.q2Status === 'near'
    ? '#6366F1'
    : agent.q2Status === 'reserved'
    ? '#C5C3BB'
    : '#D0342C'
  const trainingTone = agent.training.status === 'Reserved'
    ? { color: '#94A3B8', bg: '#F8F9FA' }
    : ['On Track', 'Complete'].includes(agent.training.status)
    ? { color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)' }
    : { color: '#D0342C', bg: 'rgba(208,52,44,0.1)' }

  return (
    <div
      style={{
        ...s.agentRow,
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        backgroundColor: hovered ? '#FDFCFA' : 'transparent',
        opacity: agent.reserved ? 0.62 : 1,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Avatar + name */}
      <div style={s.agentCell}>
        <div style={{ ...s.agentAvatar, backgroundColor: agent.avatarColor }}>
          {agent.initials}
        </div>
        <div>
          <div style={s.agentName}>{agent.name}</div>
          <div style={s.agentRegion}>{agent.region}</div>
        </div>
      </div>

      {/* Clients */}
      <div style={s.numCell}>{agent.clientCount}</div>

      {/* Policies */}
      <div style={s.numCell}>{agent.policyCount}</div>

      {/* Pipeline leads */}
      <div style={s.numCell}>{agent.pipelineLeads}</div>

      {/* Tasks done */}
      <div style={s.numCell}>{agent.completedTasks}</div>

      {/* Q2 progress */}
      <div style={s.q2Cell}>
        <div style={s.q2Label}>{agent.q2Label}</div>
        <div style={s.q2BarTrack}>
          <div style={{ ...s.q2BarFill, width: `${Math.min(agent.q2Pct, 100)}%`, backgroundColor: barColor }} />
        </div>
        <div style={{ ...s.q2Pct, color: barColor }}>{agent.q2Pct}%</div>
      </div>

      {/* Training */}
      <div style={s.trainingCell}>
        <div style={{ ...s.trainingBadge, color: trainingTone.color, backgroundColor: trainingTone.bg }}>
          {agent.training.status}
        </div>
        <div style={s.trainingMeta}>
          {agent.training.status === 'Reserved'
            ? 'Awaiting activation'
            : `${agent.training.completed}/${agent.training.total} done`}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Alert row
// ─────────────────────────────────────────────────────────────────────────────

function AlertRow({ alert, isLast }) {
  const levelColor = alert.level === 'urgent' ? '#D0342C' : alert.level === 'warning' ? '#6366F1' : '#0EA5E9'
  const levelBg    = alert.level === 'urgent' ? 'rgba(208,52,44,0.08)' : alert.level === 'warning' ? 'rgba(99,102,241,0.08)' : 'rgba(14,165,233,0.08)'

  return (
    <div style={{ ...s.alertRow, borderBottom: isLast ? 'none' : '1px solid #F8F9FA' }}>
      <div style={{ ...s.alertDot, backgroundColor: levelColor }} />
      <div style={s.alertBody}>
        <div style={{ ...s.alertLabel, color: levelColor, backgroundColor: levelBg }}>
          {alert.label}
        </div>
        <div style={s.alertText}>{alert.text}</div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Activity row
// ─────────────────────────────────────────────────────────────────────────────

function ActivityRow({ entry, isLast }) {
  const initials = entry.actorName.split(' ').map(w => w[0]).join('').slice(0, 2)
  const colorMap = {
    'Sarah Mitchell': '#6366F1', 'Marcus Webb': '#0EA5E9',
    'Diana Reyes': '#6366F1', 'Terrence Obi': '#0F172A',
    'Nina Kowalski': '#64748B', 'Home Office': '#0F172A',
  }
  const color = colorMap[entry.actorName] || '#64748B'

  return (
    <div style={{ ...s.actRow, borderBottom: isLast ? 'none' : '1px solid #F8F9FA' }}>
      <div style={{ ...s.actAvatar, backgroundColor: color }}>{initials}</div>
      <div style={s.actBody}>
        <span style={s.actName}>{entry.actorName}</span>
        <span style={s.actAction}> {entry.action}</span>
      </div>
      <div style={s.actTime}>{entry.timestamp.split(' · ')[0]}</div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Quick action button
// ─────────────────────────────────────────────────────────────────────────────

function QuickAction({ icon: Icon, label, sub, onClick, accent }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...s.qaBtn,
        backgroundColor: hovered ? '#F8F9FA' : '#FAFAF8',
        borderColor: hovered ? '#D4D0C8' : '#E2E8F0',
      }}
    >
      <div style={{ ...s.qaIcon, backgroundColor: accent + '18' }}>
        <Icon size={18} color={accent} />
      </div>
      <div style={s.qaText}>
        <div style={s.qaLabel}>{label}</div>
        <div style={s.qaSub}>{sub}</div>
      </div>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </button>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Toast notification for quick actions
// ─────────────────────────────────────────────────────────────────────────────

function Toast({ message, visible }) {
  return (
    <div style={{
      position: 'fixed', bottom: '32px', left: '50%', transform: 'translateX(-50%)',
      backgroundColor: '#0F172A', color: '#F8F9FA',
      fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500',
      padding: '10px 20px', borderRadius: '8px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      opacity: visible ? 1 : 0,
      transition: 'opacity 200ms ease',
      pointerEvents: 'none', zIndex: 999,
    }}>
      {message}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function OwnerOverview({ onImportClick }) {
  const [toast, setToast] = useState({ visible: false, message: '' })

  function showToast(msg) {
    setToast({ visible: true, message: msg })
    setTimeout(() => setToast({ visible: false, message: '' }), 2200)
  }

  const activePolicies = POLICIES.filter(p => p.status === 'Active').length
  const pipelineLeads  = LEADS.filter(l => !['Closed Won', 'Closed Lost'].includes(l.status)).length
  const urgentTasks    = TASKS.filter(t => !t.completed && t.priority === 'Urgent').length
  const atRiskClients  = CLIENTS.filter(c => c.status === 'At Risk').length

  const sortedActivity = [...ACTIVITY_LOG].reverse().slice(0, 20)

  return (
    <div className="fade-in" style={s.page}>

      {/* ── Page header ──────────────────────────────────── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={{ ...s.pageTitle, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>Good morning, Elli</span>
            <IconSparkle size={20} color="#6366F1" />
          </h1>
          <p style={s.pageSub}>Here's what's happening across your firm today, June 8, 2026.</p>
        </div>
      </div>

      {/* ── KPI Bar ──────────────────────────────────────── */}
      <div style={s.kpiGrid}>
        <KPICard label="Total Clients"      value={FIRM_STATS.totalClients}    sub={`across ${TOTAL_AGENT_SEATS} advisor seats`} accentColor="#0F172A" />
        <KPICard label="Active Policies"    value={activePolicies}             sub={`of ${FIRM_STATS.totalPolicies} total`}  accentColor="#0EA5E9" />
        <KPICard label="Total Coverage"     value={FIRM_STATS.totalCoverage}   sub="all active policies"       accentColor="#0EA5E9" />
        <KPICard label="Monthly Premium"    value={FIRM_STATS.monthlyPremium}  sub="recurring revenue"         accentColor="#6366F1" trend="+8% vs last month" />
        <KPICard label="Leads in Pipeline"  value={pipelineLeads}              sub="requiring follow-up"       accentColor="#6366F1" />
        <KPICard label="Urgent Tasks"       value={urgentTasks}                sub={`${atRiskClients} at-risk clients`} accentColor="#D0342C" />
      </div>

      {/* ── Middle: Agent table + Alerts ─────────────────── */}
      <div style={s.midGrid}>

        {/* Agent performance table */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <div style={s.cardTitle}>Agent Performance — Q2 2026</div>
            <div style={s.cardMeta}>Updated today</div>
          </div>

          {/* Table header */}
          <div style={s.tableHead}>
            <div style={s.agentCell}>Agent</div>
            <div style={s.numCell}>Clients</div>
            <div style={s.numCell}>Policies</div>
            <div style={s.numCell}>Pipeline</div>
            <div style={s.numCell}>Tasks Done</div>
            <div style={s.q2Cell}>Q2 Target</div>
            <div style={s.trainingCell}>Training</div>
          </div>

          {/* Agent rows */}
          {AGENT_PERF.map((agent, i) => (
            <AgentRow key={agent.id} agent={agent} isLast={i === AGENT_PERF.length - 1} />
          ))}
        </div>

        {/* Alerts panel */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <div style={s.cardTitle}>Alerts</div>
            <div style={{ ...s.alertBadge }}>{ALERTS.filter(a => a.level === 'urgent').length} urgent</div>
          </div>

          {ALERTS.map((alert, i) => (
            <AlertRow key={alert.id} alert={alert} isLast={i === ALERTS.length - 1} />
          ))}
        </div>
      </div>

      {/* ── Bottom: Activity feed + Quick actions ────────── */}
      <div style={s.botGrid}>

        {/* Activity feed */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <div style={s.cardTitle}>Recent Activity</div>
            <div style={s.cardMeta}>Last {sortedActivity.length} actions firm-wide</div>
          </div>
          {sortedActivity.map((entry, i) => (
            <ActivityRow key={entry.id} entry={entry} isLast={i === sortedActivity.length - 1} />
          ))}
        </div>

        {/* Quick actions */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <div style={s.cardTitle}>Quick Actions</div>
          </div>
          <div style={s.qaList}>
            <QuickAction
              icon={IconInbox} label="Import Data"
              sub="Upload a spreadsheet and preview mapped records"
              accent="#0EA5E9"
              onClick={() => onImportClick ? onImportClick() : showToast('Import flow is unavailable right now')}
            />
            <QuickAction
              icon={IconUser} label="Add Client"
              sub="Create a new client profile"
              accent="#0F172A"
              onClick={() => showToast('Add Client — coming in the next build step')}
            />
            <QuickAction
              icon={IconCheck} label="Assign Task"
              sub="Create and assign to an agent"
              accent="#6366F1"
              onClick={() => showToast('Assign Task — coming in the next build step')}
            />
            <QuickAction
              icon={IconBriefcase} label="Create Lead"
              sub="Add a new prospect to the pipeline"
              accent="#0EA5E9"
              onClick={() => showToast('Create Lead — coming in the next build step')}
            />
            <QuickAction
              icon={IconMail} label="Send Message"
              sub="Message an agent or the team"
              accent="#64748B"
              onClick={() => showToast('Send Message — coming in the next build step')}
            />
          </div>

          {/* Firm summary pill */}
          <div style={s.firmSummary}>
            <div style={s.firmSummaryRow}>
              <span style={s.fsl}>At-risk clients</span>
              <span style={{ ...s.fsv, color: '#D0342C' }}>{atRiskClients}</span>
            </div>
            <div style={s.firmSummaryRow}>
              <span style={s.fsl}>Review due</span>
              <span style={{ ...s.fsv, color: '#6366F1' }}>{CLIENTS.filter(c => c.status === 'Review Due').length}</span>
            </div>
            <div style={s.firmSummaryRow}>
              <span style={s.fsl}>Open tasks</span>
              <span style={s.fsv}>{TASKS.filter(t => !t.completed).length}</span>
            </div>
            <div style={s.firmSummaryRow}>
              <span style={s.fsl}>Unread messages</span>
              <span style={s.fsv}>{MESSAGES_UNREAD}</span>
            </div>
          </div>
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}

const MESSAGES_UNREAD = MESSAGES.filter(m => m.unread).length

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '1400px', width: '100%' },

  pageHeader: {
    marginBottom: '32px',
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
  },

  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '30px', fontWeight: '600',
    color: '#0F172A', letterSpacing: '-0.03em', marginBottom: '6px',
  },

  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#64748B', lineHeight: '1.5',
  },

  // ── KPI grid ──

  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '14px',
    marginBottom: '24px',
  },

  kpiCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    padding: '18px 18px 16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    position: 'relative',
    overflow: 'hidden',
  },

  kpiAccent: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: '3px', borderRadius: '12px 12px 0 0',
  },

  kpiLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em',
    marginBottom: '8px', marginTop: '4px',
  },

  kpiValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '24px', fontWeight: '600',
    letterSpacing: '-0.02em', lineHeight: 1,
    marginBottom: '6px',
  },

  kpiSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8',
  },

  kpiTrend: {
    display: 'inline-block',
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px', fontWeight: '600',
    borderRadius: '4px', padding: '2px 6px',
    marginTop: '6px',
  },

  // ── Layout grids ──

  midGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 340px',
    gap: '20px',
    marginBottom: '20px',
    alignItems: 'start',
  },

  botGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 340px',
    gap: '20px',
    alignItems: 'start',
  },

  // ── Card shell ──

  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    overflow: 'hidden',
  },

  cardHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid #F1F5F9',
  },

  cardTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '600',
    color: '#0F172A', letterSpacing: '0.01em',
  },

  cardMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#94A3B8',
  },

  alertBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#D0342C', backgroundColor: 'rgba(208,52,44,0.1)',
    borderRadius: '20px', padding: '2px 8px',
  },

  // ── Agent table ──

  tableHead: {
    display: 'grid',
    gridTemplateColumns: '220px 70px 70px 70px 70px 1fr 120px',
    padding: '8px 20px',
    backgroundColor: '#FAFAF8',
    borderBottom: '1px solid #F1F5F9',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em',
  },

  agentRow: {
    display: 'grid',
    gridTemplateColumns: '220px 70px 70px 70px 70px 1fr 120px',
    padding: '14px 20px',
    alignItems: 'center',
    transition: 'background-color 120ms ease',
  },

  agentCell: {
    display: 'flex', alignItems: 'center', gap: '10px',
  },

  agentAvatar: {
    width: '32px', height: '32px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0,
  },

  agentName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
  },

  agentRegion: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8', marginTop: '1px',
  },

  numCell: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '14px', fontWeight: '500',
    color: '#0F172A', textAlign: 'center',
  },

  q2Cell: {
    paddingRight: '16px',
  },

  q2Label: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', color: '#64748B',
    marginBottom: '5px',
  },

  q2BarTrack: {
    height: '5px', backgroundColor: '#F1F5F9', borderRadius: '3px',
    overflow: 'hidden', marginBottom: '4px',
  },

  q2BarFill: {
    height: '100%', borderRadius: '3px',
    transition: 'width 600ms ease',
  },

  q2Pct: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px', fontWeight: '600',
  },

  trainingCell: {
    display: 'flex', flexDirection: 'column', gap: '3px',
  },

  trainingBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', fontWeight: '600',
    borderRadius: '20px', padding: '2px 8px',
    display: 'inline-block', alignSelf: 'flex-start',
  },

  trainingMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px', color: '#94A3B8',
  },

  // ── Alerts ──

  alertRow: {
    display: 'flex', alignItems: 'flex-start', gap: '12px',
    padding: '12px 20px',
    transition: 'background-color 120ms ease',
  },

  alertDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    marginTop: '4px', flexShrink: 0,
  },

  alertBody: { flex: 1, minWidth: 0 },

  alertLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.06em',
    borderRadius: '4px', padding: '1px 6px',
    display: 'inline-block', marginBottom: '4px',
  },

  alertText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12.5px', color: '#0F172A', lineHeight: '1.4',
  },

  // ── Activity feed ──

  actRow: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '10px 20px',
  },

  actAvatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px', fontWeight: '600', color: '#F8F9FA', flexShrink: 0,
  },

  actBody: {
    flex: 1, minWidth: 0,
    fontFamily: "'DM Sans', sans-serif", fontSize: '12.5px',
    color: '#0F172A', lineHeight: '1.4',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },

  actName: {
    fontWeight: '600',
  },

  actAction: {
    color: '#64748B',
  },

  actTime: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10.5px', color: '#94A3B8', flexShrink: 0,
  },

  // ── Quick actions ──

  qaList: {
    display: 'flex', flexDirection: 'column', gap: '1px',
    padding: '8px 12px',
  },

  qaBtn: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '12px 10px', border: '1px solid #E2E8F0',
    borderRadius: '9px', cursor: 'pointer',
    width: '100%', textAlign: 'left',
    transition: 'background-color 150ms ease, border-color 150ms ease',
    marginBottom: '6px',
  },

  qaIcon: {
    width: '38px', height: '38px', borderRadius: '9px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },

  qaText: { flex: 1 },

  qaLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500', color: '#0F172A',
  },

  qaSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px', color: '#94A3B8', marginTop: '1px',
  },

  // ── Firm summary ──

  firmSummary: {
    margin: '0 12px 12px',
    backgroundColor: '#FAFAF8',
    border: '1px solid #F1F5F9',
    borderRadius: '8px',
    padding: '12px 14px',
  },

  firmSummaryRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '5px 0',
  },

  fsl: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#64748B',
  },

  fsv: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px', fontWeight: '600', color: '#0F172A',
  },
}
