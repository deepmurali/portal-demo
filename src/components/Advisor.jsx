/**
 * Advisor.jsx — My Advisor view.
 * Profile card for Kassandra Talavera with contact options.
 * "Available now" badge is dynamic — reflects real current day/time (MST).
 */

import { useState } from 'react'
import { IconMail, IconPhone, IconCalendar } from './icons'

// ── Availability logic ────────────────────────────────────────────────────────

function getAvailabilityStatus() {
  // Detect if current time is Mon–Fri, 9am–5pm Mountain Time (MST = UTC-7 / MDT = UTC-6)
  const now = new Date()
  // Mountain Time offset: standard -7, daylight -6. Use Intl for accuracy.
  const mstStr = now.toLocaleString('en-US', { timeZone: 'America/Denver' })
  const mstDate = new Date(mstStr)
  const day = mstDate.getDay()    // 0=Sun, 1=Mon ... 6=Sat
  const hour = mstDate.getHours()
  const isWeekday = day >= 1 && day <= 5
  const isWorkHours = hour >= 9 && hour < 17
  return isWeekday && isWorkHours
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const AVAILABLE_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

// ── Component ─────────────────────────────────────────────────────────────────

export default function Advisor() {
  const isAvailableNow = getAvailabilityStatus()

  return (
    <div style={styles.container} className="fade-in">

      {/* ── Header ───────────────────────────── */}
      <div style={styles.pageHeader}>
        <h1 style={styles.pageTitle}>My Advisor</h1>
        <p style={styles.pageSub}>
          Your dedicated financial professional. Reach out any time during business hours.
        </p>
      </div>

      {/* ── Profile card ─────────────────────── */}
      <div style={styles.profileCard}>

        <div style={styles.profileLeft}>
          <div style={styles.avatar}>KT</div>
          <div>
            <h2 style={styles.advisorName}>Kassandra Talavera</h2>
            <div style={styles.advisorTitle}>Marketing Director & Financial Professional</div>
            {/* Dynamic availability badge */}
            <div style={{
              ...styles.availableBadge,
              color: isAvailableNow ? '#2D6A4F' : '#6B6A63',
              backgroundColor: isAvailableNow ? 'rgba(45,106,79,0.1)' : 'rgba(107,106,99,0.08)',
              border: `1px solid ${isAvailableNow ? 'rgba(45,106,79,0.2)' : 'rgba(107,106,99,0.2)'}`,
            }}>
              <span style={{
                ...styles.availableDot,
                backgroundColor: isAvailableNow ? '#2D6A4F' : '#6B6A63',
              }} />
              {isAvailableNow ? 'Available now' : 'Available Mon–Fri, 9am–5pm MST'}
            </div>
          </div>
        </div>

        <div style={styles.cardDivider} />

        <div style={styles.bioSection}>
          <h3 style={styles.bioLabel}>About Kassandra</h3>
          <p style={styles.bioText}>
            Kass specializes in trust-based financial planning and has helped hundreds of families
            protect their futures. Her approach combines in-depth needs analysis with long-term
            relationship building — ensuring your coverage evolves as your life does.
          </p>
          <p style={{ ...styles.bioText, marginTop: '12px' }}>
            She is available Monday through Friday, 9am–5pm MST, and typically responds to
            messages within one business day.
          </p>
        </div>

        <div style={styles.cardDivider} />

        <div style={styles.availSection}>
          <h3 style={styles.availLabel}>Availability</h3>
          <div style={styles.daysRow}>
            {DAYS.map(day => {
              const isOn = AVAILABLE_DAYS.includes(day)
              return (
                <div key={day} style={{
                  ...styles.dayChip,
                  backgroundColor: isOn ? 'rgba(45,106,79,0.1)' : '#F5F3EF',
                  color: isOn ? '#2D6A4F' : '#6B6A63',
                  border: `1px solid ${isOn ? 'rgba(45,106,79,0.2)' : '#E8E6DF'}`,
                  fontWeight: isOn ? '600' : '400',
                }}>
                  {day}
                </div>
              )
            })}
            <span style={styles.hoursNote}>9:00 am – 5:00 pm MST</span>
          </div>
        </div>

      </div>

      {/* ── Contact cards ─────────────────────── */}
      <div style={styles.contactGrid}>

        <ContactCard
          icon={<IconMail size={22} color="#C47F5A" />}
          label="Email"
          value="kassandra@visionaryfinancial.com"
          action="Send Email"
          onClick={() => window.location.href = 'mailto:kassandra@visionaryfinancial.com'}
          accentBg="rgba(196,127,90,0.08)"
        />

        <ContactCard
          icon={<IconPhone size={22} color="#2D6A4F" />}
          label="Phone"
          value="(602) 919-9245"
          action="Call Now"
          onClick={() => window.location.href = 'tel:+16029199245'}
          accentBg="rgba(45,106,79,0.08)"
        />

        <ContactCard
          icon={<IconCalendar size={22} color="#1A1A18" />}
          label="Schedule"
          value="Book a 30-min call"
          action="Schedule a Call"
          onClick={() => window.open('#', '_blank')}
          accentBg="rgba(26,26,24,0.05)"
          primary
        />

      </div>

      {/* ── Firm info ─────────────────────────── */}
      <div style={styles.firmCard}>
        <div style={styles.firmLeft}>
          <div style={styles.firmLogoMark}>VF</div>
          <div>
            <div style={styles.firmName}>Visionary Financial LLC</div>
            <div style={styles.firmAddress}>Phoenix, AZ · Licensed in AZ, TX, CA, NV</div>
          </div>
        </div>
        <div style={styles.firmNote}>
          Securities offered through licensed representatives. Insurance products are not FDIC insured.
        </div>
      </div>

    </div>
  )
}

// ── Contact card sub-component ────────────────────────────────────────────────

function ContactCard({ icon, label, value, action, onClick, accentBg, primary }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      style={{
        ...styles.contactCard,
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hovered ? '0 4px 16px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.06)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ ...styles.contactIconWrap, backgroundColor: accentBg }}>
        {icon}
      </div>
      <div style={styles.contactLabel}>{label}</div>
      <div style={styles.contactValue}>{value}</div>
      <button
        className="btn-pressable"
        style={{ ...styles.contactBtn, ...(primary ? styles.contactBtnPrimary : {}) }}
        onClick={onClick}
        onMouseEnter={e => { e.currentTarget.style.backgroundColor = primary ? '#333330' : '#EEEAE3' }}
        onMouseLeave={e => { e.currentTarget.style.backgroundColor = primary ? '#1A1A18' : '#FAF9F6' }}
      >
        {action}
      </button>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  container: {
    maxWidth: '900px',
    width: '100%',
  },

  pageHeader: {
    marginBottom: '32px',
  },

  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '32px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.03em',
    marginBottom: '8px',
  },

  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#6B6A63',
    lineHeight: '1.6',
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    padding: '28px',
    marginBottom: '20px',
  },

  profileLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '24px',
  },

  avatar: {
    width: '72px',
    height: '72px',
    backgroundColor: '#C47F5A',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '22px',
    fontWeight: '600',
    color: '#FAF9F6',
    letterSpacing: '0.02em',
    flexShrink: 0,
    boxShadow: '0 0 0 4px rgba(196,127,90,0.15)',
  },

  advisorName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '22px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.02em',
    marginBottom: '4px',
  },

  advisorTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#6B6A63',
    marginBottom: '8px',
  },

  availableBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '20px',
    padding: '4px 10px',
    transition: 'color 200ms ease, background-color 200ms ease, border-color 200ms ease',
  },

  availableDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
  },

  cardDivider: {
    borderTop: '1px solid #F0EDE6',
    margin: '20px 0',
  },

  bioSection: {},

  bioLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '10px',
  },

  bioText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#1A1A18',
    lineHeight: '1.7',
  },

  availSection: {},

  availLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '12px',
  },

  daysRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },

  dayChip: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    borderRadius: '6px',
    padding: '5px 10px',
  },

  hoursNote: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px',
    color: '#6B6A63',
    marginLeft: '8px',
  },

  contactGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
    marginBottom: '20px',
  },

  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    padding: '24px',
    transition: 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },

  contactIconWrap: {
    width: '44px',
    height: '44px',
    borderRadius: '11px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
  },

  contactLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '4px',
  },

  contactValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#1A1A18',
    fontWeight: '500',
    marginBottom: '20px',
    flex: 1,
    lineHeight: '1.4',
  },

  contactBtn: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#1A1A18',
    backgroundColor: '#FAF9F6',
    border: '1px solid #E8E6DF',
    borderRadius: '7px',
    padding: '8px 16px',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, transform 100ms ease-out',
    width: '100%',
    textAlign: 'center',
  },

  contactBtnPrimary: {
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    border: '1px solid #1A1A18',
  },

  firmCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FDFCFA',
    border: '1px solid #E8E6DF',
    borderRadius: '10px',
    padding: '16px 20px',
    gap: '20px',
  },

  firmLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
  },

  firmLogoMark: {
    width: '32px',
    height: '32px',
    backgroundColor: '#1A1A18',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Playfair Display', serif",
    fontSize: '12px',
    fontWeight: '700',
    color: '#FAF9F6',
  },

  firmName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '600',
    color: '#1A1A18',
  },

  firmAddress: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    marginTop: '1px',
  },

  firmNote: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#6B6A63',
    lineHeight: '1.5',
    textAlign: 'right',
  },
}
