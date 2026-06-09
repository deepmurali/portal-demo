import { useState } from 'react'
import { IconCheck } from '../../components/icons'
import { AGENTS } from '../../data/mockData'

const CHECKLIST_ITEMS = [
  'Portal account created',
  'License verified',
  'E&O insurance on file',
  'Direct deposit set up',
  'Training path assigned',
  'Intro meeting scheduled',
  'First client assigned',
]

const ONBOARDING_IDS = ['a-005', 'a-006', 'a-007', 'a-008', 'a-009', 'a-010', 'a-011', 'a-012', 'a-013', 'a-014']

function initialChecklist(agentId) {
  const base = {
    'Portal account created': true,
    'License verified': agentId !== 'a-011',
    'E&O insurance on file': !['a-010', 'a-011'].includes(agentId),
    'Direct deposit set up': !['a-009', 'a-010', 'a-011'].includes(agentId),
    'Training path assigned': true,
    'Intro meeting scheduled': true,
    'First client assigned': ['a-005', 'a-006', 'a-007', 'a-008', 'a-009', 'a-010', 'a-011'].includes(agentId),
  }

  if (['a-012', 'a-013', 'a-014'].includes(agentId)) {
    return Object.fromEntries(CHECKLIST_ITEMS.map(item => [item, false]))
  }

  return base
}

export default function AdminOnboarding() {
  const onboardingAgents = AGENTS.filter(agent => ONBOARDING_IDS.includes(agent.id))
  const [checklists, setChecklists] = useState(
    Object.fromEntries(onboardingAgents.map(agent => [agent.id, initialChecklist(agent.id)])),
  )

  function toggle(agentId, item) {
    setChecklists(prev => ({
      ...prev,
      [agentId]: {
        ...prev[agentId],
        [item]: !prev[agentId][item],
      },
    }))
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Onboarding</h1>
          <p style={styles.sub}>Track activation and launch readiness for new advisors and reserved seats.</p>
        </div>
      </div>

      <div style={styles.grid}>
        {onboardingAgents.map(agent => {
          const reserved = Boolean(agent.reserved)
          const completed = Object.values(checklists[agent.id] || {}).filter(Boolean).length

          return (
            <div
              key={agent.id}
              style={{
                ...styles.card,
                opacity: reserved ? 0.74 : 1,
              }}
            >
              <div style={styles.cardHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ ...styles.avatar, backgroundColor: agent.avatarColor }}>{agent.initials}</div>
                  <div>
                    <div style={styles.agentName}>{agent.name}</div>
                    <div style={styles.agentSub}>{agent.reserved ? agent.email : `${agent.region} · Hired ${agent.hireDate}`}</div>
                  </div>
                </div>
                <span style={{ ...styles.countPill, backgroundColor: reserved ? '#F5F3EF' : 'rgba(45,106,79,0.1)', color: reserved ? '#9B9A93' : '#2D6A4F' }}>
                  {reserved ? 'Reserved' : `${completed}/${CHECKLIST_ITEMS.length}`}
                </span>
              </div>

              {reserved ? (
                <div style={styles.reservedState}>
                  <div style={styles.reservedTitle}>Account not yet activated</div>
                  <div style={styles.reservedText}>
                    Keep this slot available for hiring. When activated, Ari can work through the full onboarding checklist here.
                  </div>
                </div>
              ) : (
                <div style={styles.checklist}>
                  {CHECKLIST_ITEMS.map(item => {
                    const checked = checklists[agent.id]?.[item]
                    return (
                      <button
                        key={item}
                        type="button"
                        style={styles.checkRow}
                        onClick={() => toggle(agent.id, item)}
                      >
                        <span style={{ ...styles.checkIcon, ...(checked ? styles.checkIconActive : {}) }}>
                          {checked ? <IconCheck size={12} color="#FAF9F6" /> : null}
                        </span>
                        <span style={{ ...styles.checkLabel, color: checked ? '#1A1A18' : '#6B6A63' }}>{item}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  page: { maxWidth: '1220px', width: '100%' },
  header: { marginBottom: '20px' },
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '18px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
    borderRadius: '14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '18px 18px 14px',
    borderBottom: '1px solid #F0EDE6',
  },
  avatar: {
    width: '36px',
    height: '36px',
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
  agentName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '2px',
  },
  agentSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#9B9A93',
  },
  countPill: {
    borderRadius: '999px',
    padding: '5px 10px',
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    fontWeight: '700',
    flexShrink: 0,
  },
  checklist: {
    display: 'flex',
    flexDirection: 'column',
    padding: '8px 18px 16px',
  },
  checkRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 0',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    textAlign: 'left',
  },
  checkIcon: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '2px solid #D1CFC7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#FAF9F6',
    fontSize: '11px',
    fontWeight: '700',
    flexShrink: 0,
  },
  checkIconActive: {
    borderColor: '#2D6A4F',
    backgroundColor: '#2D6A4F',
  },
  checkLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
  },
  reservedState: {
    padding: '20px 18px 22px',
  },
  reservedTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '700',
    color: '#1A1A18',
    marginBottom: '6px',
  },
  reservedText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
    lineHeight: '1.6',
  },
}
