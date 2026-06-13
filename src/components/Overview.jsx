import { useState } from 'react'
import { IconActivity } from './icons'

// ── Data ──────────────────────────────────────────────────────────────────────

const getStats = (onNavigate) => [
  {
    label: 'Total Coverage',
    value: '$1,250,000',
    subtext: 'Across all active policies',
    accent: '#6366F1',
    valueColor: '#6366F1',
    borderColor: '#6366F1',
    clickable: false,
    trend: {
      type: 'sparkline',
      // portfolio value in $K over 6 quarters
      data: [820, 950, 1050, 1100, 1200, 1250],
      delta: '+$430K',
      period: 'since 2021',
      color: '#0EA5E9',
    },
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/>
      </svg>
    ),
  },
  {
    label: 'Active Policies',
    value: '2',
    subtext: 'Both policies in good standing',
    accent: '#0EA5E9',
    valueColor: '#0EA5E9',
    borderColor: '#0EA5E9',
    clickable: true,
    onClick: () => onNavigate('policies'),
    trend: {
      type: 'pills',
      items: [
        { label: 'TERM', color: '#6366F1' },
        { label: 'IUL',  color: '#0EA5E9' },
      ],
    },
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 11 12 14 22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
  {
    label: 'Next Review Date',
    value: 'Mar 12, 2027',
    subtext: 'Annual policy review scheduled',
    accent: '#64748B',
    valueColor: '#0F172A',
    borderColor: '#0F172A',
    clickable: false,
    trend: {
      type: 'countdown',
      // 1 month elapsed of 10-month cycle (last review May 2026, next Mar 2027)
      monthsElapsed: 1,
      totalMonths: 10,
      label: '9 months away',
      color: '#64748B',
    },
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
  },
]

const ACTIVITY = [
  { id: 1, label: 'Annual Review Summary uploaded',    sub: 'Annual Review 2025 — now available in Documents', date: 'May 14, 2026', dot: '#6366F1', nav: 'documents' },
  { id: 2, label: 'Annual review scheduled',           sub: 'Meeting with Sarah Mitchell',                          date: 'Apr 30, 2026', dot: '#0EA5E9', nav: 'advisor'   },
  { id: 3, label: 'Beneficiary information confirmed', sub: 'IUL Policy — Primary & contingent verified',     date: 'Mar 11, 2026', dot: '#0EA5E9', nav: 'policies'  },
  { id: 4, label: 'Premium payment processed',         sub: 'Index Universal Life — $310.00',                 date: 'Mar 1, 2026',  dot: '#64748B', nav: 'policies'  },
  { id: 5, label: 'Policy document updated',           sub: 'Term Life Insurance — Policy Agreement',         date: 'Jan 15, 2026', dot: '#6366F1', nav: 'documents' },
]

const HEALTH_INDICATORS = [
  { label: 'Beneficiaries', value: 'Verified', ok: true  },
  { label: 'Coverage Gap',  value: 'None',     ok: true  },
  { label: 'Premiums',      value: 'Current',  ok: true  },
  { label: 'Annual Review', value: 'Mar 2027', ok: false },
]

const POLICY_SUMMARY = [
  { id: 'TL-2022-0041',  name: 'Term Life Insurance',  badge: 'TERM', coverage: '$500,000',  premium: '$142/mo', detail: 'Renews Jan 2032',    color: '#6366F1' },
  { id: 'IUL-2023-0089', name: 'Index Universal Life', badge: 'IUL',  coverage: '$750,000',  premium: '$310/mo', detail: 'Cash value $24,300', color: '#0EA5E9' },
]

// ── Main Component ────────────────────────────────────────────────────────────

export default function Overview({ onNavigate }) {
  const stats = getStats(onNavigate)

  return (
    <div style={styles.container} className="fade-in">

      <div style={styles.header}>
        <h1 style={styles.welcomeText}>Welcome back, Sarah.</h1>
        <p style={styles.welcomeSub}>Here's an overview of your coverage and recent account activity.</p>
      </div>

      {/* ── Full-width stat bar ─────────────── */}
      <div style={styles.statsGrid}>
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} index={i} />
        ))}
      </div>

      <div style={styles.twoColGrid}>

        {/* ── LEFT: cash value · activity ── */}
        <div style={styles.leftCol}>

          <CashValueWidget />

          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <div style={styles.sectionTitleRow}>
                <IconActivity size={16} color="#64748B" />
                <h2 style={styles.sectionTitle}>Recent Activity</h2>
              </div>
            </div>
            <div>
              {ACTIVITY.map((item, i) => (
                <ActivityRow
                  key={item.id}
                  item={item}
                  isLast={i === ACTIVITY.length - 1}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>

        </div>

        {/* ── RIGHT: gauge · actions · policies ── */}
        <div style={styles.rightCol}>
          <CoverageHealthGauge />
          <PolicySummaryWidget onNavigate={onNavigate} />
        </div>

      </div>
    </div>
  )
}

// ── Coverage Health Gauge ─────────────────────────────────────────────────────

const COVERAGE_SCORE = 78

function CoverageHealthGauge() {
  const cx = 100, cy = 108, r = 84

  // SVG arc math: semicircle from 9 o'clock to 3 o'clock going through top
  // angle=0 → score fills nothing (left end), angle=π → score fills all (right end)
  const angle = Math.PI * (1 - COVERAGE_SCORE / 100)
  const scoreEndX = (cx + r * Math.cos(angle)).toFixed(2)
  const scoreEndY = (cy - r * Math.sin(angle)).toFixed(2)

  const trackPath = `M ${cx - r},${cy} A ${r},${r} 0 0,1 ${cx + r},${cy}`
  const scorePath = `M ${cx - r},${cy} A ${r},${r} 0 0,1 ${scoreEndX},${scoreEndY}`

  return (
    <div style={styles.gaugeCard}>
      <div style={styles.gaugeTopRow}>
        <span style={styles.gaugeTitle}>Coverage Health</span>
        <span style={styles.gaugeBadge}>Good</span>
      </div>

      <div style={styles.gaugeSvgWrap}>
        <svg viewBox="0 0 200 115" width="100%" style={{ overflow: 'visible', display: 'block' }}>
          <path d={trackPath} fill="none" stroke="#E2E8F0" strokeWidth="11" strokeLinecap="round"/>
          <path
            d={scorePath}
            fill="none"
            stroke="#6366F1"
            strokeWidth="11"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            style={{
              animation: 'gaugeDrawIn 900ms cubic-bezier(0.23, 1, 0.32, 1) 300ms both',
            }}
          />
          <text x="100" y="96" textAnchor="middle"
            fontFamily="'DM Mono', monospace" fontSize="38" fontWeight="500"
            fill="#0F172A" letterSpacing="-1">
            {COVERAGE_SCORE}
          </text>
          <text x="100" y="113" textAnchor="middle"
            fontFamily="'DM Sans', sans-serif" fontSize="11" fill="#64748B">
            out of 100
          </text>
        </svg>
      </div>

      <div style={styles.gaugeGrid}>
        {HEALTH_INDICATORS.map(ind => (
          <div key={ind.label} style={styles.gaugeCell}>
            <div style={styles.gaugeCellLabel}>{ind.label}</div>
            <div style={styles.gaugeCellValueRow}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', flexShrink: 0, backgroundColor: ind.ok ? '#0EA5E9' : '#6366F1' }}/>
              <span style={{ ...styles.gaugeCellValue, color: ind.ok ? '#0EA5E9' : '#6366F1' }}>
                {ind.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Policy Summary Widget ─────────────────────────────────────────────────────

function PolicySummaryWidget({ onNavigate }) {
  return (
    <div style={styles.policyCard}>
      <div style={styles.policyHeader}>
        <span style={styles.policyTitle}>Your Policies</span>
        <button
          style={styles.policyViewAll}
          onClick={() => onNavigate('policies')}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#6366F1' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#64748B' }}
        >
          View all →
        </button>
      </div>
      {POLICY_SUMMARY.map((p, i) => (
        <PolicyRow
          key={p.id}
          policy={p}
          onNavigate={onNavigate}
          isLast={i === POLICY_SUMMARY.length - 1}
        />
      ))}
    </div>
  )
}

function PolicyRow({ policy, onNavigate, isLast }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onNavigate('policies')}
      onKeyDown={(e) => e.key === 'Enter' && onNavigate('policies')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.policyRow,
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        backgroundColor: hovered ? '#FDFCFA' : 'transparent',
        cursor: 'pointer',
        transition: 'background-color 150ms ease',
        outline: 'none',
      }}
    >
      <div style={{
        ...styles.policyBadge,
        color: policy.color,
        borderColor: `${policy.color}40`,
        backgroundColor: `${policy.color}12`,
      }}>
        {policy.badge}
      </div>
      <div style={styles.policyRowContent}>
        <div style={{ ...styles.policyName, color: hovered ? '#6366F1' : '#0F172A', transition: 'color 150ms ease' }}>
          {policy.name}
        </div>
        <div style={styles.policyMeta}>
          <span>{policy.coverage}</span>
          <span style={styles.metaDot}>·</span>
          <span>{policy.premium}</span>
          <span style={styles.metaDot}>·</span>
          <span style={{ color: '#64748B' }}>{policy.detail}</span>
        </div>
      </div>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
        stroke={hovered ? '#6366F1' : '#C8C5BC'}
        strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        style={{ flexShrink: 0, transition: 'stroke 150ms ease' }}>
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </div>
  )
}

// ── Cash Value Widget ─────────────────────────────────────────────────────────

const CASH_DATA = [
  { v: 18400, month: 'Oct 2025', short: 'Oct' },
  { v: 19100, month: 'Nov 2025', short: 'Nov' },
  { v: 19800, month: 'Dec 2025', short: 'Dec' },
  { v: 20600, month: 'Jan 2026', short: 'Jan' },
  { v: 21500, month: 'Feb 2026', short: 'Feb' },
  { v: 22400, month: 'Mar 2026', short: 'Mar' },
  { v: 23100, month: 'Apr 2026', short: 'Apr' },
  { v: 24300, month: 'May 2026', short: 'May' },
]

function CashValueWidget() {
  const [tip, setTip] = useState(null)

  // SVG coordinate system
  const VW = 500, VH = 220
  const PL = 52, PR = 8, PT = 14, PB = 30
  const CW = VW - PL - PR, CH = VH - PT - PB
  const DMIN = 17000, DMAX = 25500, DRANGE = DMAX - DMIN

  const toX = (i) => PL + (i / (CASH_DATA.length - 1)) * CW
  const toY = (v) => PT + (1 - (v - DMIN) / DRANGE) * CH

  const pts = CASH_DATA.map((d, i) => ({
    x: toX(i), y: toY(d.v),
    value: d.v, month: d.month, short: d.short, idx: i,
    delta: i > 0 ? d.v - CASH_DATA[i - 1].v : null,
  }))

  const linePath = pts.map((p, i) =>
    (i === 0 ? 'M' : 'L') + `${p.x.toFixed(1)},${p.y.toFixed(1)}`
  ).join(' ')
  const areaPath =
    `M${PL},${PT + CH} ` +
    pts.map(p => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
    ` L${(PL + CW).toFixed(1)},${PT + CH} Z`

  const Y_TICKS = [18000, 20000, 22000, 24000]
  const last = pts[pts.length - 1]

  const handleMouseMove = (e) => {
    const w = e.currentTarget.clientWidth
    const h = e.currentTarget.clientHeight
    const r = e.currentTarget.getBoundingClientRect()
    const svgX = ((e.clientX - r.left) / w) * VW
    const nearest = pts.reduce((b, p) => Math.abs(p.x - svgX) < Math.abs(b.x - svgX) ? p : b)
    setTip({
      ...nearest,
      // screen-space position within the chart wrapper div
      sx: (nearest.x / VW) * w,
      sy: (nearest.y / VH) * h,
    })
  }

  return (
    <div style={styles.cashCard}>

      {/* ── Header row ── */}
      <div style={styles.cashHeader}>
        <div>
          <div style={styles.cashBadge}>Index Universal Life</div>
          <div style={styles.cashLabel}>Estimated Cash Value</div>
        </div>
        <div style={styles.cashHeaderRight}>
          <div style={styles.cashValue}>$24,300</div>
          <div style={styles.cashGrowth}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="18 15 12 9 6 15"/>
            </svg>
            <span style={{ color: '#0EA5E9', fontFamily: "'DM Mono', monospace", fontSize: '12px', fontWeight: '500' }}>+$1,200</span>
            <span style={{ color: '#64748B', fontFamily: "'DM Sans', sans-serif", fontSize: '11px' }}>vs last month</span>
          </div>
        </div>
      </div>
      <div style={styles.cashMeta}>IUL-2023-0089 · S&P 500 indexed · 0% floor</div>

      {/* ── Chart ── */}
      <div style={styles.cashChartWrap} onMouseLeave={() => setTip(null)}>
        <svg
          width="100%"
          height="220"
          viewBox={`0 0 ${VW} ${VH}`}
          preserveAspectRatio="none"
          onMouseMove={handleMouseMove}
          style={{ display: 'block', cursor: 'crosshair' }}
        >
          <defs>
            <linearGradient id="cashAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#0EA5E9" stopOpacity="0.30"/>
              <stop offset="65%"  stopColor="#0EA5E9" stopOpacity="0.07"/>
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0"/>
            </linearGradient>
          </defs>

          {/* Y-axis gridlines + labels */}
          {Y_TICKS.map(v => {
            const y = toY(v)
            return (
              <g key={v}>
                <line x1={PL} y1={y.toFixed(1)} x2={PL + CW} y2={y.toFixed(1)} stroke="#F1F5F9" strokeWidth="1"/>
                <text x={PL - 6} y={(y + 3.5).toFixed(1)} textAnchor="end"
                  fontFamily="'DM Mono', monospace" fontSize="10" fill="#A8A59E">
                  ${v / 1000}K
                </text>
              </g>
            )
          })}

          {/* X-axis labels */}
          {pts.map((p, i) => (
            <text key={i} x={p.x.toFixed(1)} y={(VH - 5).toFixed(1)} textAnchor="middle"
              fontFamily="'DM Mono', monospace" fontSize="10" fill="#A8A59E">
              {p.short}
            </text>
          ))}

          {/* Area fill — hidden until line completes, then fades in */}
          <path
            d={areaPath}
            fill="url(#cashAreaGrad)"
            style={{ animation: 'areaFadeIn 350ms ease 900ms both' }}
          />

          {/* Line — draws left → right on mount */}
          <path
            d={linePath}
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            strokeDasharray="1"
            style={{ animation: 'lineDrawIn 700ms cubic-bezier(0.23, 1, 0.32, 1) both' }}
          />

          {/* Terminal dot — appears as the line finishes */}
          <circle
            cx={last.x.toFixed(1)}
            cy={last.y.toFixed(1)}
            r="4.5"
            fill="#0EA5E9"
            stroke="white"
            strokeWidth="2"
            style={{ animation: 'areaFadeIn 200ms ease 700ms both' }}
          />

          {/* Hover crosshair + highlight */}
          {tip && (
            <g>
              <line
                x1={tip.x.toFixed(1)} y1={PT}
                x2={tip.x.toFixed(1)} y2={(PT + CH).toFixed(1)}
                stroke="#0F172A" strokeWidth="1" strokeDasharray="3,3" opacity="0.18"
              />
              <circle
                cx={tip.x.toFixed(1)} cy={tip.y.toFixed(1)}
                r="5.5" fill="#0EA5E9" stroke="white" strokeWidth="2.5"
              />
            </g>
          )}
        </svg>

        {/* Tooltip — DOM element so text isn't distorted by preserveAspectRatio:none */}
        {tip && (
          <div style={{
            ...cashTipStyle,
            // Last 2 points: flip tooltip left so it doesn't overflow the card edge
            left: tip.idx >= CASH_DATA.length - 2 ? tip.sx - 108 : tip.sx + 12,
            top: Math.max(4, tip.sy - 72),
          }}>
            <div style={cashTipStyles.month}>{tip.month}</div>
            <div style={cashTipStyles.value}>${tip.value.toLocaleString()}</div>
            {tip.delta != null && (
              <div style={cashTipStyles.delta}>+${tip.delta.toLocaleString()}</div>
            )}
          </div>
        )}
      </div>

    </div>
  )
}

const cashTipStyle = {
  position: 'absolute',
  backgroundColor: '#0F172A',
  borderRadius: '8px',
  padding: '8px 11px',
  pointerEvents: 'none',
  zIndex: 10,
  whiteSpace: 'nowrap',
}

const cashTipStyles = {
  month: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    color: 'rgba(255,255,255,0.5)',
    marginBottom: '3px',
    letterSpacing: '0.03em',
  },
  value: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '15px',
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: '-0.02em',
    lineHeight: '1.2',
  },
  delta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#6FCF97',
    marginTop: '3px',
  },
}

// ── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, subtext, accent, valueColor, borderColor, icon, clickable, onClick, trend, index }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onClick : undefined}
      onKeyDown={clickable ? (e) => { if (e.key === 'Enter') onClick() } : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.statCard,
        animation: 'cardFadeUp 300ms cubic-bezier(0.23, 1, 0.32, 1) both',
        animationDelay: `${index * 60}ms`,
        // Colored top border overwrites the default 1px from styles.statCard
        borderTop: `3px solid ${borderColor}`,
        cursor: clickable ? 'pointer' : 'default',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hovered
          ? '0 6px 20px rgba(0,0,0,0.09), 0 2px 6px rgba(0,0,0,0.05)'
          : '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        outline: 'none',
      }}
    >
      <div style={{ ...styles.statIconWrap, backgroundColor: `${accent}12`, color: accent }}>
        {icon}
      </div>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, color: valueColor }}>{value}</div>
      <div style={styles.statSub}>
        {subtext}
        {clickable && <span style={{ color: '#6366F1', marginLeft: '6px', fontSize: '11px' }}>→ View</span>}
      </div>
      {trend && (
        <>
          <div style={styles.statDivider} />
          <TrendIndicator trend={trend} />
        </>
      )}
    </div>
  )
}

// ── Trend Indicator ───────────────────────────────────────────────────────────

function TrendIndicator({ trend }) {
  if (trend.type === 'sparkline') {
    const { data, delta, period, color } = trend
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    const W = 72, H = 22

    const pts = data.map((v, i) => {
      const x = ((i / (data.length - 1)) * (W - 6) + 3).toFixed(1)
      const y = (H - 3 - ((v - min) / range) * (H - 7)).toFixed(1)
      return `${x},${y}`
    })
    const last = pts[pts.length - 1].split(',')
    const areaPath = `M3,${H - 1} ${pts.map(p => `L${p}`).join(' ')} L${(W - 3).toFixed(1)},${H - 1} Z`

    return (
      <div style={trendStyles.row}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ flexShrink: 0 }}>
          <defs>
            <linearGradient id="spGradCov" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
              <stop offset="100%" stopColor={color} stopOpacity="0"/>
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#spGradCov)"/>
          <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx={parseFloat(last[0])} cy={parseFloat(last[1])} r="2.5" fill={color}/>
        </svg>
        <div style={trendStyles.textCol}>
          <span style={{ ...trendStyles.delta, color }}>↑ {delta}</span>
          <span style={trendStyles.period}>{period}</span>
        </div>
      </div>
    )
  }

  if (trend.type === 'pills') {
    return (
      <div style={trendStyles.row}>
        {trend.items.map(item => (
          <span key={item.label} style={{
            ...trendStyles.pill,
            color: item.color,
            backgroundColor: `${item.color}12`,
            borderColor: `${item.color}38`,
          }}>
            {item.label} · Active
          </span>
        ))}
      </div>
    )
  }

  if (trend.type === 'countdown') {
    const pct = (trend.monthsElapsed / trend.totalMonths) * 100
    return (
      <div style={trendStyles.col}>
        <div style={trendStyles.progressTrack}>
          <div style={{
            ...trendStyles.progressFill,
            width: `${pct}%`,
            backgroundColor: trend.color,
          }}/>
        </div>
        <span style={trendStyles.countLabel}>{trend.label}</span>
      </div>
    )
  }

  return null
}

const trendStyles = {
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  col: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  textCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
  },
  delta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '-0.01em',
  },
  period: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    color: '#64748B',
  },
  pill: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '0.05em',
    border: '1px solid',
    borderRadius: '5px',
    padding: '2px 7px',
  },
  progressTrack: {
    height: '3px',
    backgroundColor: '#E2E8F0',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '2px',
  },
  countLabel: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#64748B',
  },
}

// ── Activity Row ──────────────────────────────────────────────────────────────

function ActivityRow({ item, isLast, onNavigate }) {
  const [hovered, setHovered] = useState(false)
  const isClickable = !!item.nav

  return (
    <div
      style={{
        ...styles.activityRow,
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        backgroundColor: hovered ? '#FDFCFA' : 'transparent',
        cursor: isClickable ? 'pointer' : 'default',
        transition: 'background-color 150ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => isClickable && onNavigate(item.nav)}
    >
      <div style={styles.activityDotCol}>
        <div style={{ ...styles.activityDot, backgroundColor: item.dot }}/>
        {!isLast && <div style={styles.activityLine}/>}
      </div>
      <div style={styles.activityContent}>
        <div style={{ ...styles.activityLabel, color: hovered ? '#6366F1' : '#0F172A', transition: 'color 150ms ease' }}>
          {item.label}
        </div>
        <div style={styles.activitySub}>{item.sub}</div>
      </div>
      <div style={styles.activityRight}>
        <div style={styles.activityDate}>{item.date}</div>
        {isClickable && (
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none"
            stroke="#6366F1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{
              opacity: hovered ? 1 : 0,
              transform: hovered ? 'translateX(0)' : 'translateX(-4px)',
              transition: 'opacity 150ms cubic-bezier(0.23, 1, 0.32, 1), transform 150ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        )}
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  container: {
    width: '100%',
  },

  header: {
    marginBottom: '32px',
  },

  welcomeText: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '36px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.03em',
    lineHeight: '1.15',
    marginBottom: '10px',
  },

  welcomeSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#64748B',
    lineHeight: '1.6',
  },

  // ── Layout ───────────────────────────────

  twoColGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    alignItems: 'start',
  },

  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },

  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'sticky',
    top: '24px',
  },

  // ── Stat cards ───────────────────────────

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
    marginBottom: '24px',
  },

  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    padding: '24px',
    transition: 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease',
  },

  statIconWrap: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
  },

  statLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '500',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '7px',
  },

  statValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '28px',
    fontWeight: '500',
    letterSpacing: '-0.03em',
    lineHeight: '1.05',
    marginBottom: '5px',
  },

  statSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.4',
    marginBottom: '0',
  },

  statDivider: {
    height: '1px',
    backgroundColor: '#F1F5F9',
    margin: '14px 0 12px',
  },

  // ── Cash value ───────────────────────────

  cashCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    padding: '22px 24px 0',
  },

  cashHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '6px',
  },

  cashHeaderRight: {
    textAlign: 'right',
  },

  cashBadge: {
    display: 'inline-block',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '600',
    color: '#0EA5E9',
    backgroundColor: 'rgba(14,165,233,0.1)',
    border: '1px solid rgba(14,165,233,0.18)',
    borderRadius: '20px',
    padding: '3px 9px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    marginBottom: '8px',
  },

  cashLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '500',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
  },

  cashValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '26px',
    fontWeight: '500',
    color: '#0F172A',
    letterSpacing: '-0.03em',
    lineHeight: '1.1',
    marginBottom: '5px',
  },

  cashGrowth: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '4px',
  },

  cashMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    color: '#A8A59E',
    lineHeight: '1.5',
    marginBottom: '4px',
  },

  cashChartWrap: {
    position: 'relative',
    marginLeft: '-24px',
    marginRight: '-24px',
  },

  // ── Activity ─────────────────────────────

  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  sectionHeader: {
    padding: '18px 22px',
    borderBottom: '1px solid #F1F5F9',
  },

  sectionTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  sectionTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.01em',
  },

  activityRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '14px 22px',
  },

  activityDotCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: '4px',
    flexShrink: 0,
    width: '12px',
  },

  activityDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
  },

  activityLine: {
    width: '1px',
    flex: 1,
    minHeight: '20px',
    backgroundColor: '#E2E8F0',
    marginTop: '4px',
  },

  activityContent: {
    flex: 1,
    minWidth: 0,
  },

  activityLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '2px',
  },

  activitySub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
  },

  activityRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexShrink: 0,
    paddingTop: '2px',
  },

  activityDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#64748B',
    whiteSpace: 'nowrap',
  },

  // ── Coverage gauge ───────────────────────

  gaugeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    padding: '22px 24px 24px',
    overflow: 'hidden',
  },

  gaugeTopRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },

  gaugeTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.01em',
  },

  gaugeBadge: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#0EA5E9',
    backgroundColor: 'rgba(14,165,233,0.1)',
    border: '1px solid rgba(14,165,233,0.18)',
    borderRadius: '20px',
    padding: '2px 10px',
  },

  gaugeSvgWrap: {
    maxWidth: '210px',
    margin: '0 auto 20px',
  },

  gaugeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px 8px',
    borderTop: '1px solid #F1F5F9',
    paddingTop: '16px',
  },

  gaugeCell: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  gaugeCellLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#64748B',
    fontWeight: '500',
  },

  gaugeCellValueRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },

  gaugeCellValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '600',
  },

  // ── Policy summary ───────────────────────

  policyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  policyHeader: {
    padding: '16px 20px',
    borderBottom: '1px solid #F1F5F9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  policyTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.01em',
  },

  policyViewAll: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    fontWeight: '500',
    color: '#64748B',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    transition: 'color 150ms ease',
  },

  policyRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 20px',
    outline: 'none',
  },

  policyBadge: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '0.06em',
    border: '1px solid',
    borderRadius: '6px',
    padding: '3px 7px',
    flexShrink: 0,
  },

  policyRowContent: {
    flex: 1,
    minWidth: 0,
  },

  policyName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '3px',
  },

  policyMeta: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    color: '#64748B',
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0 4px',
  },

  metaDot: {
    color: '#C8C5BC',
  },
}
