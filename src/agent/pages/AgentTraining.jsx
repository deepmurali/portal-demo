import { useState } from 'react'
import { IconBookOpen, IconCheck, IconMail, IconPhone } from '../../components/icons'
import { TRAINING } from '../../data/mockData'

export default function AgentTraining() {
  const [isTrainer, setIsTrainer] = useState(true)

  return (
    <div className="fade-in">

      {/* ── Header + toggle ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Training</h1>
          <p style={styles.pageSub}>
            {isTrainer
              ? `${TRAINING.trainees.length} trainees assigned to you`
              : 'Your progress with Kassandra Talavera'}
          </p>
        </div>

        {/* Trainer / Trainee toggle */}
        <div style={styles.toggle}>
          <button
            onClick={() => setIsTrainer(true)}
            style={{ ...styles.toggleBtn, ...(isTrainer ? styles.toggleBtnActive : {}) }}
          >
            <IconBookOpen size={14} color={isTrainer ? '#FAF9F6' : '#6B6A63'} />
            Trainer View
          </button>
          <button
            onClick={() => setIsTrainer(false)}
            style={{ ...styles.toggleBtn, ...(!isTrainer ? styles.toggleBtnActive : {}) }}
          >
            <IconCheck size={14} color={!isTrainer ? '#FAF9F6' : '#6B6A63'} />
            Trainee View
          </button>
        </div>
      </div>

      {isTrainer ? (
        <TrainerView />
      ) : (
        <TraineeView />
      )}

    </div>
  )
}

// ── Trainer View ──────────────────────────────────────────────────────────────

function TrainerView() {
  return (
    <div>
      {TRAINING.trainees.map((trainee, i) => (
        <TraineeCard key={trainee.id} trainee={trainee} index={i} />
      ))}
    </div>
  )
}

function TraineeCard({ trainee, index }) {
  const [hovered, setHovered] = useState(false)
  const pct = Math.round((trainee.progress / trainee.total) * 100)
  const isOnTrack = trainee.status === 'On Track'

  return (
    <div
      style={{
        ...styles.traineeCard,
        animation: 'cardFadeUp 300ms cubic-bezier(0.23, 1, 0.32, 1) both',
        animationDelay: `${index * 80}ms`,
        boxShadow: hovered
          ? '0 6px 20px rgba(0,0,0,0.08)'
          : '0 1px 3px rgba(0,0,0,0.06)',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        transition: 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top row: avatar + info + status */}
      <div style={styles.traineeTopRow}>
        <div style={{ ...styles.traineeAvatar, backgroundColor: trainee.avatarColor }}>
          {trainee.initials}
        </div>
        <div style={styles.traineeInfo}>
          <div style={styles.traineeName}>{trainee.name}</div>
          <div style={styles.traineeEmail}>{trainee.email}</div>
        </div>
        <div style={{
          ...styles.statusBadge,
          color: isOnTrack ? '#2D6A4F' : '#C47F5A',
          backgroundColor: isOnTrack ? 'rgba(45,106,79,0.1)' : 'rgba(196,127,90,0.1)',
          borderColor: isOnTrack ? 'rgba(45,106,79,0.2)' : 'rgba(196,127,90,0.2)',
        }}>
          {trainee.status}
        </div>
      </div>

      {/* Progress bar */}
      <div style={styles.progressSection}>
        <div style={styles.progressHeader}>
          <span style={styles.progressLabel}>Milestone Progress</span>
          <span style={styles.progressFraction}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontWeight: '600', color: '#1A1A18' }}>{trainee.progress}</span>
            <span style={{ color: '#9B9A93' }}>/{trainee.total}</span>
          </span>
        </div>
        <div style={styles.progressTrack}>
          <div style={{
            ...styles.progressFill,
            width: `${pct}%`,
            backgroundColor: isOnTrack ? '#2D6A4F' : '#C47F5A',
          }} />
        </div>
        <div style={styles.progressFooter}>
          <span style={styles.nextMilestone}>Next: {trainee.nextMilestone}</span>
          <span style={styles.progressPct}>{pct}%</span>
        </div>
      </div>

      {/* Meta row */}
      <div style={styles.traineeMeta}>
        <span style={styles.metaItem}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Started {trainee.startDate}
        </span>
        <button
          style={styles.contactBtn}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#F0EDE6'; e.currentTarget.style.borderColor = '#C47F5A'; e.currentTarget.style.color = '#C47F5A' }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.borderColor = '#E8E6DF'; e.currentTarget.style.color = '#6B6A63' }}
        >
          <IconMail size={12} color="currentColor" />
          Message
        </button>
      </div>
    </div>
  )
}

// ── Trainee View ──────────────────────────────────────────────────────────────

function TraineeView() {
  const { trainer, myProgress } = TRAINING
  const completed = myProgress.filter(m => m.completed).length
  const total = myProgress.length
  const pct = Math.round((completed / total) * 100)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '24px', alignItems: 'start' }}>

      {/* ── Trainer card ── */}
      <div style={styles.trainerCard}>
        <div style={styles.trainerHeader}>
          <div style={styles.trainerAvatarLg}>
            {trainer.initials}
          </div>
          <div style={styles.onlineDot} title="Available Mon–Fri" />
        </div>
        <div style={styles.trainerName}>{trainer.name}</div>
        <div style={styles.trainerRole}>{trainer.role}</div>

        <div style={styles.trainerDivider} />

        <div style={styles.trainerContactRow}>
          <IconMail size={14} color="#C47F5A" />
          <a href={`mailto:${trainer.email}`} style={styles.trainerLink}>{trainer.email}</a>
        </div>
        <div style={styles.trainerContactRow}>
          <IconPhone size={14} color="#C47F5A" />
          <span style={styles.trainerContactValue}>{trainer.phone}</span>
        </div>

        <button
          style={styles.scheduleBtn}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333330'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1A1A18'}
        >
          Schedule a Call
        </button>
      </div>

      {/* ── My progress ── */}
      <div style={styles.progressCard}>
        <div style={styles.progressCardHeader}>
          <div>
            <div style={styles.progressCardTitle}>My Progress</div>
            <div style={styles.progressCardSub}>{completed} of {total} milestones complete</div>
          </div>
          <div style={styles.progressRing}>
            <svg width="52" height="52" viewBox="0 0 52 52">
              <circle cx="26" cy="26" r="22" fill="none" stroke="#E8E6DF" strokeWidth="4" />
              <circle
                cx="26" cy="26" r="22"
                fill="none"
                stroke="#2D6A4F"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 22}`}
                strokeDashoffset={`${2 * Math.PI * 22 * (1 - pct / 100)}`}
                transform="rotate(-90 26 26)"
                style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.23, 1, 0.32, 1)' }}
              />
              <text x="26" y="30" textAnchor="middle" fontFamily="'DM Mono', monospace" fontSize="12" fontWeight="600" fill="#1A1A18">
                {pct}%
              </text>
            </svg>
          </div>
        </div>

        <div style={styles.milestoneList}>
          {myProgress.map((m, i) => (
            <div key={i} style={{
              ...styles.milestoneRow,
              borderBottom: i < myProgress.length - 1 ? '1px solid #F5F4F0' : 'none',
              opacity: !m.completed && i > completed ? 0.5 : 1,
            }}>
              <div style={{
                ...styles.milestoneCheck,
                backgroundColor: m.completed ? '#2D6A4F' : '#E8E6DF',
                border: m.completed ? 'none' : '1.5px solid #C8C5BC',
              }}>
                {m.completed && <IconCheck size={11} color="#FAF9F6" />}
              </div>
              <div style={styles.milestoneContent}>
                <div style={{
                  ...styles.milestoneName,
                  textDecoration: m.completed ? 'none' : 'none',
                  color: m.completed ? '#1A1A18' : '#6B6A63',
                  fontWeight: m.completed ? '500' : '400',
                }}>
                  {m.milestone}
                </div>
                {m.date && (
                  <div style={styles.milestoneDate}>
                    {m.completed ? `Completed ${m.date}` : `Target: ${m.date}`}
                  </div>
                )}
              </div>
              {m.completed && (
                <div style={styles.completedBadge}>✓</div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '28px',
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

  toggle: {
    display: 'flex',
    gap: '4px',
    backgroundColor: '#F5F3EF',
    borderRadius: '10px',
    padding: '4px',
    flexShrink: 0,
  },

  toggleBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '7px',
    backgroundColor: 'transparent',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#6B6A63',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease',
  },

  toggleBtnActive: {
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
  },

  // ── Trainer view ──

  traineeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    padding: '24px',
    marginBottom: '16px',
  },

  traineeTopRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '20px',
  },

  traineeAvatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#FAF9F6',
    flexShrink: 0,
    letterSpacing: '0.02em',
  },

  traineeInfo: { flex: 1, minWidth: 0 },

  traineeName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '2px',
  },

  traineeEmail: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
  },

  statusBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    padding: '4px 10px',
    borderRadius: '20px',
    border: '1px solid',
    flexShrink: 0,
  },

  progressSection: { marginBottom: '16px' },

  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },

  progressLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#6B6A63',
  },

  progressFraction: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#1A1A18',
  },

  progressTrack: {
    height: '6px',
    backgroundColor: '#E8E6DF',
    borderRadius: '3px',
    overflow: 'hidden',
    marginBottom: '6px',
  },

  progressFill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 500ms cubic-bezier(0.23, 1, 0.32, 1)',
  },

  progressFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  nextMilestone: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#6B6A63',
  },

  progressPct: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
  },

  traineeMeta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '14px',
    borderTop: '1px solid #F0EDE6',
  },

  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
  },

  contactBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 12px',
    border: '1px solid #E8E6DF',
    borderRadius: '7px',
    backgroundColor: 'transparent',
    color: '#6B6A63',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
  },

  // ── Trainee view ──

  trainerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    padding: '28px 24px',
    textAlign: 'center',
    position: 'sticky',
    top: '24px',
  },

  trainerHeader: {
    position: 'relative',
    display: 'inline-block',
    marginBottom: '16px',
  },

  trainerAvatarLg: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: '#C47F5A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '20px',
    fontWeight: '600',
    color: '#FAF9F6',
    letterSpacing: '0.02em',
    margin: '0 auto',
  },

  onlineDot: {
    position: 'absolute',
    bottom: '2px',
    right: '2px',
    width: '14px',
    height: '14px',
    backgroundColor: '#6DBF93',
    borderRadius: '50%',
    border: '2px solid #FFFFFF',
    boxShadow: '0 0 0 2px rgba(109,191,147,0.2)',
  },

  trainerName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '20px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.01em',
    marginBottom: '4px',
  },

  trainerRole: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
    lineHeight: '1.4',
    marginBottom: '0',
  },

  trainerDivider: {
    borderTop: '1px solid #F0EDE6',
    margin: '20px 0 16px',
  },

  trainerContactRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '10px',
  },

  trainerLink: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#6B6A63',
    textDecoration: 'none',
  },

  trainerContactValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#6B6A63',
  },

  scheduleBtn: {
    display: 'block',
    width: '100%',
    height: '40px',
    marginTop: '20px',
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    border: 'none',
    borderRadius: '8px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
    letterSpacing: '0.01em',
  },

  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  progressCardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #F0EDE6',
  },

  progressCardTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '600',
    color: '#1A1A18',
    marginBottom: '4px',
  },

  progressCardSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
  },

  progressRing: { flexShrink: 0 },

  milestoneList: { padding: '0' },

  milestoneRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 24px',
    transition: 'opacity 200ms ease',
  },

  milestoneCheck: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'background-color 200ms ease',
  },

  milestoneContent: { flex: 1, minWidth: 0 },

  milestoneName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    lineHeight: '1.4',
    marginBottom: '2px',
  },

  milestoneDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#9B9A93',
  },

  completedBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#2D6A4F',
    fontWeight: '600',
    flexShrink: 0,
  },
}
