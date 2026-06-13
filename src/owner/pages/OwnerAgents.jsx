/**
 * OwnerAgents.jsx — My Agents page for Sarah Mitchell (Owner)
 *
 * KPI bar · Agent cards (production, clients, pipeline, training)
 * Click agent card → slide-in detail drawer with full stats + client list + open tasks
 */

import { useState } from 'react'
import { IconCheck, IconCircle, IconX } from '../../components/icons'
import {
  ADMIN, AGENTS, OWNER, TRAINING,
  clientsByAgent, policiesByClient, tasksByAgent, leadsByAgent,
} from '../../data/mockData'

// ─────────────────────────────────────────────────────────────────────────────
// Derived agent data (computed once)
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

function trainerName(trainerId) {
  if (trainerId === OWNER.id) return OWNER.name
  if (trainerId === ADMIN.id) return ADMIN.name
  return AGENTS.find(agent => agent.id === trainerId)?.name ?? '—'
}

const AGENT_DATA = AGENTS.map(agent => {
  const clients       = clientsByAgent(agent.id)
  const policies      = clients.flatMap(c => policiesByClient(c.id))
  const tasks         = tasksByAgent(agent.id)
  const leads         = leadsByAgent(agent.id)
  const openTasks     = tasks.filter(t => !t.completed)
  const pipeline      = leads.filter(l => !['Closed Won', 'Closed Lost'].includes(l.status))
  const training      = TRAINING_MAP[agent.id] || {
    completed: 0,
    total: TRAINING.milestones.length,
    status: agent.reserved ? 'Reserved' : 'On Track',
  }
  const q2Pct         = agent.q2Target > 0 ? Math.round((agent.q2Actual / agent.q2Target) * 100) : 0
  const trainerLabel  = trainerName(agent.trainerId)
  const traineesOf    = TRAINING.trainees.filter(t => t.trainerId === agent.id)

  return {
    ...agent,
    clients,
    policies,
    openTasks,
    pipeline,
    training,
    q2Pct,
    q2Label:     agent.reserved ? 'Reserved slot' : `$${(agent.q2Actual / 1000).toFixed(0)}k / $${(agent.q2Target / 1000).toFixed(0)}k`,
    q2Status:    agent.q2Target === 0 ? 'reserved' : q2Pct >= 100 ? 'ahead' : q2Pct >= 80 ? 'near' : 'behind',
    trainerName: trainerLabel,
    traineesOf,
  }
})

// Firm KPIs
const FIRM_Q2_ACTUAL = AGENTS.reduce((s, a) => s + a.q2Actual, 0)
const FIRM_Q2_TARGET = AGENTS.reduce((s, a) => s + a.q2Target, 0)
const FIRM_Q2_PCT    = Math.round((FIRM_Q2_ACTUAL / FIRM_Q2_TARGET) * 100)
const BEHIND_COUNT   = AGENT_DATA.filter(a => a.training.status === 'Behind').length
const TRAINER_COUNT  = new Set(TRAINING.trainees.map(trainee => trainee.trainerId)).size
const TOTAL_MILESTONES_DONE = AGENT_DATA.reduce((sum, agent) => sum + agent.training.completed, 0)
const TOTAL_MILESTONES = TRAINING.trainees.reduce((sum, trainee) => sum + trainee.progress.length, 0)
const ACTIVE_ADVISOR_COUNT = AGENTS.filter(agent => !agent.reserved).length

// ─────────────────────────────────────────────────────────────────────────────
// Detail Drawer
// ─────────────────────────────────────────────────────────────────────────────

function AgentDetailDrawer({ agent, onClose }) {
  const trainingData  = TRAINING.trainees.find(t => t.id === agent.id)
  const milestones    = TRAINING.milestones

  return (
    <>
      {/* Backdrop */}
      <div
        style={d.backdrop}
        onClick={onClose}
      />

      {/* Drawer */}
      <div style={d.drawer}>

        {/* Header */}
        <div style={d.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ ...d.avatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
            <div>
              <div style={d.name}>{agent.name}</div>
              <div style={d.role}>{agent.role}</div>
            </div>
          </div>
          <button
            style={d.closeBtn}
            onClick={onClose}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F8F9FA'}
          >
            <IconX size={12} color="#64748B" />
          </button>
        </div>

        <div style={d.body}>

          {/* Contact */}
          <div style={d.section}>
            <div style={d.sectionTitle}>Contact</div>
            <div style={d.infoGrid}>
              <div style={d.infoRow}><span style={d.infoLabel}>Email</span><span style={d.infoVal}>{agent.email}</span></div>
              <div style={d.infoRow}><span style={d.infoLabel}>Phone</span><span style={d.infoVal}>{agent.phone}</span></div>
              <div style={d.infoRow}><span style={d.infoLabel}>Region</span><span style={d.infoVal}>{agent.region}</span></div>
              <div style={d.infoRow}><span style={d.infoLabel}>Hire Date</span><span style={d.infoVal}>{agent.hireDate}</span></div>
              <div style={d.infoRow}><span style={d.infoLabel}>License</span><span style={d.infoVal}>{agent.licenseState} · Exp {agent.licenseExpiry}</span></div>
              <div style={d.infoRow}><span style={d.infoLabel}>Trainer</span><span style={d.infoVal}>{agent.trainerName}</span></div>
            </div>
          </div>

          {/* Q2 Production */}
          <div style={d.section}>
            <div style={d.sectionTitle}>Q2 Production</div>
            {agent.reserved ? (
              <div style={d.empty}>Reserved seat — production begins once this account is activated.</div>
            ) : (
              <>
                <div style={d.q2Row}>
                  <div style={d.q2Labels}>
                    <span style={d.q2Actual}>${agent.q2Actual.toLocaleString()}</span>
                    <span style={d.q2Target}> / ${agent.q2Target.toLocaleString()} target</span>
                  </div>
                  <span style={{
                    ...d.q2Badge,
                    color:           agent.q2Status === 'ahead' ? '#0EA5E9' : agent.q2Status === 'near' ? '#6366F1' : '#D0342C',
                    backgroundColor: agent.q2Status === 'ahead' ? 'rgba(14,165,233,0.1)' : agent.q2Status === 'near' ? 'rgba(99,102,241,0.1)' : 'rgba(208,52,44,0.1)',
                  }}>
                    {agent.q2Pct}%
                  </span>
                </div>
                <div style={d.barTrack}>
                  <div style={{
                    ...d.barFill,
                    width: `${Math.min(agent.q2Pct, 100)}%`,
                    backgroundColor: agent.q2Status === 'ahead' ? '#0EA5E9' : agent.q2Status === 'near' ? '#6366F1' : '#D0342C',
                  }} />
                </div>
              </>
            )}
          </div>

          {/* Training milestones */}
          {trainingData && (
            <div style={d.section}>
              <div style={d.sectionTitle}>Training Progress</div>
              <div style={d.msGrid}>
                {milestones.map(ms => {
                  const prog = trainingData.progress.find(p => p.milestoneId === ms.id)
                  const done = prog?.completed
                  return (
                    <div key={ms.id} style={{ ...d.msRow }}>
                      <span style={{ ...d.msCheck, color: done ? '#0EA5E9' : '#C5C3BB' }}>
                        {done ? <IconCheck size={12} color="#0EA5E9" /> : <IconCircle size={12} color="#C5C3BB" />}
                      </span>
                      <span style={{ ...d.msTitle, color: done ? '#0F172A' : '#94A3B8' }}>
                        {ms.title}
                      </span>
                      {done && prog.date && (
                        <span style={d.msDate}>{prog.date}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Assigned clients */}
          <div style={d.section}>
            <div style={d.sectionTitle}>Clients ({agent.clients.length})</div>
            {agent.clients.length === 0 ? (
              <div style={d.empty}>
                {agent.reserved ? 'Reserved seat — client assignments begin after activation.' : 'No clients assigned yet.'}
              </div>
            ) : (
              agent.clients.map((c, i) => {
                const statusColor = c.status === 'Active' ? '#0EA5E9' : c.status === 'Review Due' ? '#6366F1' : '#D0342C'
                const statusBg    = c.status === 'Active' ? 'rgba(14,165,233,0.1)' : c.status === 'Review Due' ? 'rgba(99,102,241,0.1)' : 'rgba(208,52,44,0.1)'
                return (
                  <div key={c.id} style={{ ...d.clientRow, borderBottom: i < agent.clients.length - 1 ? '1px solid #F8F9FA' : 'none' }}>
                    <div style={{ ...d.clientAvatar, backgroundColor: c.avatarColor }}>{c.initials}</div>
                    <div style={{ flex: 1 }}>
                      <div style={d.clientName}>{c.name}</div>
                      <div style={d.clientSub}>{c.occupation}</div>
                    </div>
                    <span style={{ ...d.statusChip, color: statusColor, backgroundColor: statusBg }}>{c.status}</span>
                  </div>
                )
              })
            )}
          </div>

          {/* Open tasks */}
          {agent.openTasks.length > 0 && (
            <div style={d.section}>
              <div style={d.sectionTitle}>Open Tasks ({agent.openTasks.length})</div>
              {agent.openTasks.slice(0, 5).map((t, i) => {
                const isUrgent = t.priority === 'Urgent'
                return (
                  <div key={t.id} style={{ ...d.taskRow, borderBottom: i < Math.min(agent.openTasks.length, 5) - 1 ? '1px solid #F8F9FA' : 'none' }}>
                    <div style={{ ...d.taskDot, backgroundColor: isUrgent ? '#D0342C' : '#6366F1' }} />
                    <div style={{ flex: 1 }}>
                      <div style={d.taskDesc}>{t.description}</div>
                      {t.clientName && <div style={d.taskClient}>{t.clientName} · Due {t.dueDate}</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          {agent.openTasks.length === 0 && (
            <div style={d.section}>
              <div style={d.sectionTitle}>Open Tasks (0)</div>
              <div style={d.empty}>
                {agent.reserved ? 'Reserved seat — tasks will populate after activation.' : 'No open tasks right now.'}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

const d = {
  backdrop: {
    position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.25)',
    zIndex: 200, backdropFilter: 'blur(2px)',
  },
  drawer: {
    position: 'fixed', top: 0, right: 0, bottom: 0, width: '420px',
    backgroundColor: '#FFFFFF', zIndex: 201,
    boxShadow: '-4px 0 32px rgba(15,23,42,0.12)',
    display: 'flex', flexDirection: 'column',
    overflowY: 'auto',
  },
  header: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    padding: '24px 24px 20px', borderBottom: '1px solid #F1F5F9',
    position: 'sticky', top: 0, backgroundColor: '#FFFFFF', zIndex: 10,
  },
  avatar: {
    width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', color: '#F8F9FA',
  },
  name: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '18px', fontWeight: '600', color: '#0F172A', letterSpacing: '-0.01em',
  },
  role: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#64748B', marginTop: '2px',
  },
  closeBtn: {
    width: '30px', height: '30px', borderRadius: '6px', border: 'none',
    backgroundColor: '#F8F9FA', cursor: 'pointer', fontSize: '13px', color: '#64748B',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background-color 150ms ease', flexShrink: 0,
  },
  body: { padding: '20px 24px 40px', flex: 1 },
  section: { marginBottom: '24px' },
  sectionTitle: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '700',
    color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px',
  },
  infoGrid: { display: 'flex', flexDirection: 'column', gap: '8px' },
  infoRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8',
  },
  infoVal: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', fontWeight: '500',
    textAlign: 'right',
  },
  q2Row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' },
  q2Labels: { fontFamily: "'DM Mono', monospace" },
  q2Actual: { fontSize: '16px', fontWeight: '600', color: '#0F172A' },
  q2Target: { fontSize: '12px', color: '#94A3B8' },
  q2Badge: {
    fontFamily: "'DM Mono', monospace", fontSize: '12px', fontWeight: '700',
    borderRadius: '6px', padding: '3px 8px',
  },
  barTrack: {
    height: '6px', borderRadius: '3px', backgroundColor: '#F1F5F9', overflow: 'hidden',
  },
  barFill: {
    height: '100%', borderRadius: '3px', transition: 'width 400ms ease',
  },
  msGrid: { display: 'flex', flexDirection: 'column', gap: '7px' },
  msRow: { display: 'flex', alignItems: 'center', gap: '8px' },
  msCheck: { fontSize: '13px', fontWeight: '700', width: '16px', flexShrink: 0 },
  msTitle: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', flex: 1 },
  msDate:  { fontFamily: "'DM Mono', monospace", fontSize: '10px', color: '#94A3B8' },
  clientRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 0' },
  clientAvatar: {
    width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '600', color: '#F8F9FA',
  },
  clientName: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '500', color: '#0F172A',
  },
  clientSub: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8', marginTop: '1px',
  },
  statusChip: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700',
    borderRadius: '20px', padding: '2px 7px', flexShrink: 0,
  },
  taskRow: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '8px 0' },
  taskDot: { width: '6px', height: '6px', borderRadius: '50%', marginTop: '5px', flexShrink: 0 },
  taskDesc: { fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#0F172A', lineHeight: '1.4' },
  taskClient: { fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8', marginTop: '2px' },
  empty: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#94A3B8', fontStyle: 'italic' },
}

// ─────────────────────────────────────────────────────────────────────────────
// Agent Card
// ─────────────────────────────────────────────────────────────────────────────

function AgentCard({ agent, onClick }) {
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
        ...s.card,
        boxShadow: hovered ? '0 4px 16px rgba(15,23,42,0.09)' : '0 1px 4px rgba(15,23,42,0.05)',
        transform: hovered ? 'translateY(-1px)' : 'none',
        opacity: agent.reserved ? 0.66 : 1,
      }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Card header */}
      <div style={s.cardHeader}>
        <div style={{ ...s.avatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
        <div style={{ flex: 1 }}>
          <div style={s.agentName}>{agent.name}</div>
          <div style={s.agentRegion}>{agent.region}</div>
        </div>
        <span style={{
          ...s.trainingChip,
          color: trainingTone.color, backgroundColor: trainingTone.bg,
        }}>
          {agent.training.status}
        </span>
      </div>

      {/* Stats row */}
      <div style={s.statsRow}>
        <div style={s.stat}>
          <div style={s.statVal}>{agent.clients.length}</div>
          <div style={s.statLabel}>Clients</div>
        </div>
        <div style={s.statDiv} />
        <div style={s.stat}>
          <div style={s.statVal}>{agent.policies.length}</div>
          <div style={s.statLabel}>Policies</div>
        </div>
        <div style={s.statDiv} />
        <div style={s.stat}>
          <div style={s.statVal}>{agent.pipeline.length}</div>
          <div style={s.statLabel}>Pipeline</div>
        </div>
        <div style={s.statDiv} />
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: agent.openTasks.length > 0 ? '#6366F1' : '#0F172A' }}>
            {agent.openTasks.length}
          </div>
          <div style={s.statLabel}>Open Tasks</div>
        </div>
      </div>

      {/* Q2 production bar */}
      <div style={s.q2Section}>
        <div style={s.q2Top}>
          <span style={s.q2Caption}>Q2 Production</span>
          <span style={{ ...s.q2Value, fontFamily: "'DM Mono', monospace" }}>
            {agent.q2Label}
            {!agent.reserved && <span style={{ ...s.q2Pct, color: barColor }}> · {agent.q2Pct}%</span>}
          </span>
        </div>
        <div style={s.barTrack}>
          <div style={{ ...s.barFill, width: `${Math.min(agent.q2Pct, 100)}%`, backgroundColor: barColor }} />
        </div>
      </div>

      {/* Training milestones */}
      <div style={s.msRow}>
        <span style={s.msCaption}>Milestones</span>
        {agent.reserved ? (
          <span style={s.msDotLabel}>Reserved seat</span>
        ) : (
          <div style={s.msDots}>
            {Array.from({ length: TRAINING.milestones.length }, (_, i) => {
              const prog = TRAINING.trainees.find(t => t.id === agent.id)?.progress[i]
              return (
                <div
                  key={i}
                  style={{
                    ...s.msDot,
                    backgroundColor: prog?.completed ? '#0EA5E9' : '#E2E8F0',
                  }}
                />
              )
            })}
            <span style={s.msDotLabel}>{agent.training.completed}/{agent.training.total}</span>
          </div>
        )}
      </div>

      <div style={s.cardFooter}>
        <span style={s.viewBtn}>View details →</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function OwnerAgents() {
  const [selectedAgent, setSelectedAgent] = useState(null)

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>My Agents</h1>
          <p style={s.pageSub}>{AGENTS.length} advisor seats · {ACTIVE_ADVISOR_COUNT} active advisors · 3 reserved seats</p>
        </div>
      </div>

      {/* ── KPI bar ── */}
      <div style={s.kpiRow}>
        <div style={s.kpiCard}>
          <div style={s.kpiAccent} />
          <div style={s.kpiLabel}>Agent Seats</div>
          <div style={s.kpiValue}>{AGENTS.length}</div>
          <div style={s.kpiSub}>{TRAINER_COUNT} trainers · {TRAINING.trainees.length} trainees</div>
        </div>
        <div style={s.kpiCard}>
          <div style={{ ...s.kpiAccent, backgroundColor: '#0EA5E9' }} />
          <div style={s.kpiLabel}>Firm Q2 Production</div>
          <div style={s.kpiValue}>${(FIRM_Q2_ACTUAL / 1000).toFixed(0)}k</div>
          <div style={s.kpiSub}>of ${(FIRM_Q2_TARGET / 1000).toFixed(0)}k target · {FIRM_Q2_PCT}%</div>
        </div>
        <div style={s.kpiCard}>
          <div style={{ ...s.kpiAccent, backgroundColor: '#6366F1' }} />
          <div style={s.kpiLabel}>Total Clients</div>
          <div style={s.kpiValue}>{AGENT_DATA.reduce((s, a) => s + a.clients.length, 0)}</div>
          <div style={s.kpiSub}>across all agents</div>
        </div>
        <div style={{ ...s.kpiCard, borderColor: BEHIND_COUNT > 0 ? 'rgba(208,52,44,0.2)' : '#E2E8F0' }}>
          <div style={{ ...s.kpiAccent, backgroundColor: BEHIND_COUNT > 0 ? '#D0342C' : '#0EA5E9' }} />
          <div style={s.kpiLabel}>Training Status</div>
          <div style={{ ...s.kpiValue, color: BEHIND_COUNT > 0 ? '#D0342C' : '#0EA5E9' }}>
            {BEHIND_COUNT > 0 ? `${BEHIND_COUNT} behind` : 'All on track'}
          </div>
          <div style={s.kpiSub}>{TOTAL_MILESTONES_DONE}/{TOTAL_MILESTONES} milestones done</div>
        </div>
      </div>

      {/* ── Agent cards ── */}
      <div style={s.cardsGrid}>
        {AGENT_DATA.map(agent => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onClick={() => setSelectedAgent(agent)}
          />
        ))}
      </div>

      {/* ── Detail drawer ── */}
      {selectedAgent && (
        <AgentDetailDrawer
          agent={selectedAgent}
          onClose={() => setSelectedAgent(null)}
        />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = {
  page: { maxWidth: '960px' },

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
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', color: '#64748B',
  },

  // KPI bar
  kpiRow: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '28px',
  },
  kpiCard: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px',
    padding: '16px 18px 14px', position: 'relative', overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  kpiAccent: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
    backgroundColor: '#0F172A', borderRadius: '12px 12px 0 0',
  },
  kpiLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', fontWeight: '600',
    color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em',
    marginBottom: '8px', marginTop: '4px',
  },
  kpiValue: {
    fontFamily: "'DM Mono', monospace", fontSize: '24px', fontWeight: '600',
    letterSpacing: '-0.02em', lineHeight: 1, marginBottom: '5px', color: '#0F172A',
  },
  kpiSub: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8',
  },

  // Cards grid
  cardsGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px',
  },

  card: {
    backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px',
    padding: '20px', cursor: 'pointer',
    transition: 'box-shadow 180ms ease, transform 180ms ease',
  },
  cardHeader: {
    display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px',
  },
  avatar: {
    width: '42px', height: '42px', borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif", fontSize: '14px', fontWeight: '600', color: '#F8F9FA',
  },
  agentName: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600', color: '#0F172A',
    marginBottom: '2px',
  },
  agentRegion: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#94A3B8',
  },
  trainingChip: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', fontWeight: '700',
    borderRadius: '20px', padding: '3px 8px', flexShrink: 0,
  },

  statsRow: {
    display: 'flex', alignItems: 'center',
    backgroundColor: '#FAFAF8', borderRadius: '10px', padding: '12px 0',
    marginBottom: '16px',
  },
  stat: { flex: 1, textAlign: 'center' },
  statVal: {
    fontFamily: "'DM Mono', monospace", fontSize: '18px', fontWeight: '600',
    color: '#0F172A', lineHeight: 1, marginBottom: '4px',
  },
  statLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '10px', color: '#94A3B8',
    textTransform: 'uppercase', letterSpacing: '0.04em',
  },
  statDiv: { width: '1px', height: '28px', backgroundColor: '#E2E8F0' },

  q2Section: { marginBottom: '14px' },
  q2Top: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' },
  q2Caption: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8',
    textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: '600',
  },
  q2Value: { fontSize: '12px', color: '#0F172A' },
  q2Pct:   { fontWeight: '700' },
  barTrack: { height: '5px', borderRadius: '3px', backgroundColor: '#F1F5F9', overflow: 'hidden' },
  barFill:  { height: '100%', borderRadius: '3px', transition: 'width 500ms ease' },

  msRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
  msCaption: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#94A3B8',
    textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: '600',
  },
  msDots: { display: 'flex', alignItems: 'center', gap: '4px' },
  msDot:  { width: '10px', height: '10px', borderRadius: '50%' },
  msDotLabel: {
    fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#64748B',
    marginLeft: '6px', fontWeight: '600',
  },

  cardFooter: { borderTop: '1px solid #F1F5F9', paddingTop: '12px' },
  viewBtn: {
    fontFamily: "'DM Sans', sans-serif", fontSize: '12px', fontWeight: '500', color: '#6366F1',
  },
}
