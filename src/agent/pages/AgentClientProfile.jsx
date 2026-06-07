/**
 * AgentClientProfile.jsx — Full client profile (stub).
 * Built out completely in Prompt 5.
 */

import { CLIENT_MAP } from '../../data/mockData'

export default function AgentClientProfile({ params = {}, onNavigate }) {
  const client = CLIENT_MAP[params.clientId]

  if (!client) {
    return (
      <div style={s.wrap} className="fade-in">
        <h2 style={s.title}>Client not found</h2>
        <button onClick={() => onNavigate('clients')} style={s.back}>← Back to Clients</button>
      </div>
    )
  }

  return (
    <div style={s.wrap} className="fade-in">
      <button onClick={() => onNavigate('clients')} style={s.back}>← Back to Clients</button>

      <div style={s.profileHeader}>
        <div style={{ ...s.avatar, backgroundColor: client.avatarColor }}>
          {client.initials}
        </div>
        <div>
          <h1 style={s.name}>{client.name}</h1>
          <p style={s.meta}>{client.occupation} · {client.email} · {client.phone}</p>
        </div>
      </div>

      <div style={s.comingSoon}>
        <div style={s.icon}>👤</div>
        <h2 style={s.comingTitle}>Full Client Profile</h2>
        <p style={s.comingSub}>
          Tabs for Overview, Policies, Documents, Tasks, Notes, Interaction Timeline,
          and AI Meeting Prep are being built in the next step.
        </p>
        <div style={s.credBox}>
          <span style={s.credLabel}>Client ID</span>
          <span style={s.credVal}>{client.id}</span>
        </div>
      </div>
    </div>
  )
}

const s = {
  wrap: { maxWidth: '900px', width: '100%' },

  back: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', fontWeight: '500',
    color: '#6B6A63', background: 'none', border: 'none',
    cursor: 'pointer', padding: 0, marginBottom: '24px',
    display: 'block',
    transition: 'color 150ms ease',
  },

  profileHeader: {
    display: 'flex', alignItems: 'center', gap: '16px',
    marginBottom: '32px',
  },

  avatar: {
    width: '56px', height: '56px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'Playfair Display', serif",
    fontSize: '18px', fontWeight: '600', color: '#FAF9F6',
  },

  name: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px', fontWeight: '600',
    color: '#1A1A18', letterSpacing: '-0.02em', marginBottom: '4px',
  },

  meta: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px', color: '#6B6A63',
  },

  comingSoon: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    minHeight: '40vh', textAlign: 'center', gap: '14px',
    backgroundColor: '#FFFFFF', border: '1px solid #E8E6DF',
    borderRadius: '14px', padding: '48px',
  },

  icon: { fontSize: '40px' },

  comingTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '22px', fontWeight: '600',
    color: '#1A1A18', letterSpacing: '-0.02em',
  },

  comingSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px', color: '#6B6A63',
    lineHeight: '1.7', maxWidth: '380px',
  },

  credBox: {
    display: 'inline-flex', alignItems: 'center', gap: '10px',
    backgroundColor: '#F5F3EF', border: '1px solid #E8E6DF',
    borderRadius: '8px', padding: '8px 14px', marginTop: '6px',
  },

  credLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px', color: '#6B6A63',
  },

  credVal: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '12px', color: '#1A1A18',
  },
}
