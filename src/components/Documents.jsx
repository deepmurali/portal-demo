/**
 * Documents.jsx — Documents library view.
 * Shows a searchable file list with download actions (no-op for demo).
 */

import { useState } from 'react'
import { IconFile, IconDownload } from './icons'

// ── Mock data ─────────────────────────────────────────────────────────────────

const DOCUMENTS = [
  {
    id: 1,
    name: 'Policy Agreement – Term Life',
    type: 'PDF',
    size: '2.3 MB',
    date: 'January 2022',
    category: 'Policy',
    policy: 'TL-2022-0041',
    isNew: false,
  },
  {
    id: 2,
    name: 'Policy Agreement – Index Universal Life',
    type: 'PDF',
    size: '3.1 MB',
    date: 'March 2023',
    category: 'Policy',
    policy: 'IUL-2023-0089',
    isNew: false,
  },
  {
    id: 3,
    name: 'Annual Review Summary 2025',
    type: 'PDF',
    size: '914 KB',
    date: 'May 2026',
    category: 'Review',
    policy: null,
    isNew: true,   // this is the "1 new" document flagged in the sidebar badge
  },
  {
    id: 4,
    name: 'Beneficiary Designation Form',
    type: 'PDF',
    size: '450 KB',
    date: 'January 2022',
    category: 'Form',
    policy: 'TL-2022-0041',
    isNew: false,
  },
]

const CATEGORY_COLORS = {
  Policy: { bg: 'rgba(196, 127, 90, 0.1)',  text: '#6366F1' },
  Review: { bg: 'rgba(45, 106, 79, 0.1)',   text: '#0EA5E9' },
  Form:   { bg: 'rgba(107, 106, 99, 0.1)',  text: '#64748B' },
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function Documents() {
  const [hoveredId, setHoveredId] = useState(null)
  const [downloadedId, setDownloadedId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)

  const handleDownload = (id) => {
    setDownloadedId(id)
    setTimeout(() => setDownloadedId(null), 2000)
  }

  // Filter docs by search query (name or category)
  const filtered = DOCUMENTS.filter(doc => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      doc.name.toLowerCase().includes(q) ||
      doc.category.toLowerCase().includes(q) ||
      (doc.policy && doc.policy.toLowerCase().includes(q))
    )
  })

  return (
    <div style={styles.container} className="fade-in">

      {/* ── Header ───────────────────────────── */}
      <div style={styles.pageHeaderRow}>
        <div>
          <h1 style={styles.pageTitle}>Documents</h1>
          <p style={styles.pageSub}>
            Your policy agreements, review summaries, and forms — all in one place.
          </p>
        </div>

        {/* Search input */}
        <div style={styles.searchWrap}>
          <div style={{
            ...styles.searchBox,
            borderColor: searchFocused ? '#6366F1' : '#E2E8F0',
            boxShadow: searchFocused ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none',
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="Search documents…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              style={styles.searchInput}
              aria-label="Search documents"
            />
            {searchQuery && (
              <button
                style={styles.searchClear}
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Summary bar ──────────────────────── */}
      <div style={styles.summaryBar}>
        <div style={styles.summaryItem}>
          <span style={styles.summaryValue}>{DOCUMENTS.length}</span>
          <span style={styles.summaryLabel}>Total files</span>
        </div>
        <div style={styles.summaryDivider} />
        <div style={styles.summaryItem}>
          <span style={styles.summaryValue}>6.7 MB</span>
          <span style={styles.summaryLabel}>Total size</span>
        </div>
        <div style={styles.summaryDivider} />
        <div style={styles.summaryItem}>
          <span style={styles.summaryValue}>May 2026</span>
          <span style={styles.summaryLabel}>Last updated</span>
        </div>
        <div style={styles.summaryDivider} />
        <div style={styles.summaryItem}>
          {/* "1 new" indicator */}
          <span style={styles.newBadge}>1 New</span>
          <span style={styles.summaryLabel}>since last visit</span>
        </div>
      </div>

      {/* ── File list ────────────────────────── */}
      <div style={styles.fileList}>

        {/* Table header */}
        <div style={styles.tableHeader}>
          <span style={{ flex: 1 }}>Name</span>
          <span style={styles.colCategory}>Category</span>
          <span style={styles.colSize}>Size</span>
          <span style={styles.colDate}>Uploaded</span>
          <span style={styles.colAction} />
        </div>

        {/* Empty state */}
        {filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '10px' }}>
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <div style={styles.emptyText}>No documents match "{searchQuery}"</div>
          </div>
        ) : (
          filtered.map((doc, i) => {
            const isHovered = hoveredId === doc.id
            const isDownloaded = downloadedId === doc.id
            const catStyle = CATEGORY_COLORS[doc.category]
            const isLast = i === filtered.length - 1

            return (
              <div
                key={doc.id}
                style={{
                  ...styles.fileRow,
                  backgroundColor: isHovered ? '#FDFCFA' : (doc.isNew ? 'rgba(14,165,233,0.02)' : 'transparent'),
                  borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
                }}
                onMouseEnter={() => setHoveredId(doc.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* File icon + name */}
                <div style={styles.fileNameCell}>
                  <div style={{
                    ...styles.fileIconWrap,
                    backgroundColor: doc.isNew ? 'rgba(14,165,233,0.1)' : 'rgba(196, 127, 90, 0.08)',
                  }}>
                    <IconFile size={18} color={doc.isNew ? '#0EA5E9' : '#6366F1'} />
                  </div>
                  <div>
                    <div style={styles.fileNameRow}>
                      <div style={styles.fileName}>{doc.name}</div>
                      {doc.isNew && <span style={styles.newFileBadge}>New</span>}
                    </div>
                    {doc.policy && (
                      <div style={styles.filePolicy}>Policy #{doc.policy}</div>
                    )}
                  </div>
                </div>

                {/* Category badge */}
                <div style={styles.colCategory}>
                  <span style={{ ...styles.catBadge, backgroundColor: catStyle.bg, color: catStyle.text }}>
                    {doc.category}
                  </span>
                </div>

                {/* Size */}
                <div style={{ ...styles.colSize, ...styles.metaText }}>{doc.size}</div>

                {/* Date */}
                <div style={{ ...styles.colDate, ...styles.metaText }}>{doc.date}</div>

                {/* Download */}
                <div style={styles.colAction}>
                  <button
                    style={{ ...styles.downloadBtn, ...(isDownloaded ? styles.downloadBtnDone : {}) }}
                    onClick={() => handleDownload(doc.id)}
                    onMouseEnter={e => { if (!isDownloaded) e.currentTarget.style.backgroundColor = '#EEEAE3' }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = isDownloaded ? 'rgba(14,165,233,0.08)' : '#F8F9FA' }}
                    aria-label={`Download ${doc.name}`}
                  >
                    {isDownloaded ? (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        Saved
                      </>
                    ) : (
                      <>
                        <IconDownload size={14} color="currentColor" />
                        Download
                      </>
                    )}
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <p style={styles.footerNote}>
        All documents are stored securely with 256-bit encryption.
        Contact your advisor if you need a document not listed here.
      </p>

    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  container: {
    maxWidth: '900px',
    width: '100%',
  },

  pageHeaderRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '24px',
    marginBottom: '32px',
  },

  pageTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '32px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.03em',
    marginBottom: '8px',
  },

  pageSub: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    color: '#64748B',
    lineHeight: '1.6',
  },

  searchWrap: {
    flexShrink: 0,
    paddingTop: '8px',
  },

  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '9px',
    padding: '0 12px',
    height: '38px',
    width: '220px',
    transition: 'border-color 150ms ease, box-shadow 150ms ease',
  },

  searchInput: {
    flex: 1,
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#0F172A',
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    minWidth: 0,
  },

  searchClear: {
    display: 'flex',
    alignItems: 'center',
    background: 'none',
    border: 'none',
    color: '#64748B',
    cursor: 'pointer',
    padding: '2px',
    flexShrink: 0,
  },

  summaryBar: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    padding: '16px 24px',
    marginBottom: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },

  summaryItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  summaryValue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '16px',
    fontWeight: '500',
    color: '#0F172A',
  },

  summaryLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#64748B',
  },

  summaryDivider: {
    width: '1px',
    height: '20px',
    backgroundColor: '#E2E8F0',
    margin: '0 20px',
  },

  newBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    color: '#0EA5E9',
    backgroundColor: 'rgba(14,165,233,0.12)',
    borderRadius: '20px',
    padding: '2px 8px',
    letterSpacing: '0.03em',
  },

  fileList: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  tableHeader: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#FDFCFA',
    borderBottom: '1px solid #E2E8F0',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
  },

  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    color: '#64748B',
  },

  emptyText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    color: '#64748B',
  },

  fileRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px 24px',
    transition: 'background-color 150ms ease',
  },

  fileNameCell: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    minWidth: 0,
  },

  fileIconWrap: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'background-color 150ms ease',
  },

  fileNameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '2px',
  },

  fileName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '500',
    color: '#0F172A',
  },

  newFileBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '10px',
    fontWeight: '700',
    color: '#0EA5E9',
    backgroundColor: 'rgba(14,165,233,0.12)',
    borderRadius: '10px',
    padding: '1px 6px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },

  filePolicy: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#64748B',
  },

  colCategory: {
    width: '100px',
    flexShrink: 0,
  },

  colSize: {
    width: '80px',
    flexShrink: 0,
  },

  colDate: {
    width: '120px',
    flexShrink: 0,
  },

  colAction: {
    width: '110px',
    flexShrink: 0,
    display: 'flex',
    justifyContent: 'flex-end',
  },

  metaText: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '13px',
    color: '#64748B',
  },

  catBadge: {
    display: 'inline-block',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    borderRadius: '20px',
    padding: '3px 10px',
    letterSpacing: '0.03em',
  },

  downloadBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '500',
    color: '#0F172A',
    backgroundColor: '#F8F9FA',
    border: '1px solid #E2E8F0',
    borderRadius: '7px',
    padding: '6px 12px',
    cursor: 'pointer',
    transition: 'all 150ms ease',
    whiteSpace: 'nowrap',
  },

  downloadBtnDone: {
    color: '#0EA5E9',
    backgroundColor: 'rgba(14,165,233,0.08)',
    borderColor: 'rgba(14,165,233,0.2)',
  },

  footerNote: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#64748B',
    marginTop: '16px',
    lineHeight: '1.5',
  },
}
