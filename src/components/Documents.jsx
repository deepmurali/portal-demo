/**
 * Documents.jsx — Documents library view.
 * Shows a clean file list with download actions (no-op for demo).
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
    dateSort: '2022-01',
    category: 'Policy',
    policy: 'TL-2022-0041',
  },
  {
    id: 2,
    name: 'Policy Agreement – Index Universal Life',
    type: 'PDF',
    size: '3.1 MB',
    date: 'March 2023',
    dateSort: '2023-03',
    category: 'Policy',
    policy: 'IUL-2023-0089',
  },
  {
    id: 3,
    name: 'Annual Review Summary 2024',
    type: 'PDF',
    size: '890 KB',
    date: 'December 2024',
    dateSort: '2024-12',
    category: 'Review',
    policy: null,
  },
  {
    id: 4,
    name: 'Beneficiary Designation Form',
    type: 'PDF',
    size: '450 KB',
    date: 'January 2022',
    dateSort: '2022-01',
    category: 'Form',
    policy: 'TL-2022-0041',
  },
]

const CATEGORY_COLORS = {
  Policy: { bg: 'rgba(196, 127, 90, 0.1)',  text: '#C47F5A' },
  Review: { bg: 'rgba(45, 106, 79, 0.1)',   text: '#2D6A4F' },
  Form:   { bg: 'rgba(107, 106, 99, 0.1)',  text: '#6B6A63' },
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function Documents() {
  const [hoveredId, setHoveredId] = useState(null)
  const [downloadedId, setDownloadedId] = useState(null)

  const handleDownload = (id) => {
    // Demo no-op — shows brief "Downloaded" feedback
    setDownloadedId(id)
    setTimeout(() => setDownloadedId(null), 2000)
  }

  return (
    <div style={styles.container} className="fade-in">

      {/* ── Header ───────────────────────────── */}
      <div style={styles.pageHeader}>
        <h1 style={styles.pageTitle}>Documents</h1>
        <p style={styles.pageSub}>
          Your policy agreements, review summaries, and forms — all in one place.
        </p>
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
          <span style={styles.summaryValue}>Dec 2024</span>
          <span style={styles.summaryLabel}>Last updated</span>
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

        {/* Rows */}
        {DOCUMENTS.map((doc, i) => {
          const isHovered = hoveredId === doc.id
          const isDownloaded = downloadedId === doc.id
          const catStyle = CATEGORY_COLORS[doc.category]
          const isLast = i === DOCUMENTS.length - 1

          return (
            <div
              key={doc.id}
              style={{
                ...styles.fileRow,
                backgroundColor: isHovered ? '#FDFCFA' : 'transparent',
                borderBottom: isLast ? 'none' : '1px solid #F0EDE6',
              }}
              onMouseEnter={() => setHoveredId(doc.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* File icon + name */}
              <div style={styles.fileNameCell}>
                <div style={styles.fileIconWrap}>
                  <IconFile size={18} color="#C47F5A" />
                </div>
                <div>
                  <div style={styles.fileName}>{doc.name}</div>
                  {doc.policy && (
                    <div style={styles.filePolicy}>Policy #{doc.policy}</div>
                  )}
                </div>
              </div>

              {/* Category badge */}
              <div style={styles.colCategory}>
                <span style={{
                  ...styles.catBadge,
                  backgroundColor: catStyle.bg,
                  color: catStyle.text,
                }}>
                  {doc.category}
                </span>
              </div>

              {/* Size */}
              <div style={{ ...styles.colSize, ...styles.metaText }}>
                {doc.size}
              </div>

              {/* Date */}
              <div style={{ ...styles.colDate, ...styles.metaText }}>
                {doc.date}
              </div>

              {/* Download */}
              <div style={styles.colAction}>
                <button
                  style={{
                    ...styles.downloadBtn,
                    ...(isDownloaded ? styles.downloadBtnDone : {}),
                  }}
                  onClick={() => handleDownload(doc.id)}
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
        })}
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

  pageHeader: {
    marginBottom: '28px',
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

  summaryBar: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E6DF',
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
    color: '#1A1A18',
  },

  summaryLabel: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
  },

  summaryDivider: {
    width: '1px',
    height: '20px',
    backgroundColor: '#E8E6DF',
    margin: '0 20px',
  },

  fileList: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E8E6DF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },

  tableHeader: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#FDFCFA',
    borderBottom: '1px solid #E8E6DF',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B6A63',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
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
    backgroundColor: 'rgba(196, 127, 90, 0.08)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  fileName: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '500',
    color: '#1A1A18',
    marginBottom: '2px',
  },

  filePolicy: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#6B6A63',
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
    color: '#6B6A63',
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
    color: '#1A1A18',
    backgroundColor: '#FAF9F6',
    border: '1px solid #E8E6DF',
    borderRadius: '7px',
    padding: '6px 12px',
    cursor: 'pointer',
    transition: 'all 150ms ease',
    whiteSpace: 'nowrap',
  },

  downloadBtnDone: {
    color: '#2D6A4F',
    backgroundColor: 'rgba(45,106,79,0.08)',
    borderColor: 'rgba(45,106,79,0.2)',
  },

  footerNote: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#6B6A63',
    marginTop: '16px',
    lineHeight: '1.5',
  },
}
