import { useEffect, useMemo, useState } from 'react'
import { IconCheck, IconUpload, IconX } from './icons'
import { FIELD_LABELS, parseCsv } from './csvImportUtils'

function EmptyPreview() {
  return (
    <div style={styles.emptyPreview}>
      <div style={styles.emptyPreviewIcon}>CSV</div>
      <div style={styles.emptyPreviewTitle}>Preview your spreadsheet before import</div>
      <div style={styles.emptyPreviewText}>
        We’ll detect your headers, map the likely columns, and show the first 10 records here.
      </div>
    </div>
  )
}

export default function CsvImportModal({ isOpen, onClose }) {
  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState([])
  const [previewRows, setPreviewRows] = useState([])
  const [mappedHeaders, setMappedHeaders] = useState([])
  const [importing, setImporting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (isOpen) return
    setFileName('')
    setRows([])
    setPreviewRows([])
    setMappedHeaders([])
    setImporting(false)
    setSuccess(false)
  }, [isOpen])

  const importedCount = rows.length
  const hasPreview = mappedHeaders.length > 0 && previewRows.length > 0

  const buttonLabel = useMemo(() => {
    if (success) return '24 records imported successfully'
    if (importing) return 'Importing records…'
    return 'Confirm Import'
  }, [importing, success])

  if (!isOpen) return null

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const parsed = parseCsv(String(reader.result || ''))
      setFileName(file.name)
      setRows(parsed.rows)
      setPreviewRows(parsed.previewRows)
      setMappedHeaders(parsed.mappedHeaders)
      setImporting(false)
      setSuccess(false)
    }
    reader.readAsText(file)
  }

  function handleConfirm() {
    if (!hasPreview || importing || success) return
    setImporting(true)
    window.setTimeout(() => {
      setImporting(false)
      setSuccess(true)
      window.setTimeout(() => {
        onClose()
      }, 2000)
    }, 1000)
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={event => event.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Import from spreadsheet</h2>
            <p style={styles.subtext}>
              Upload a CSV file to import clients, policies, or leads. We&apos;ll map your columns automatically.
            </p>
          </div>
          <button
            type="button"
            style={styles.closeButton}
            onClick={onClose}
            onMouseEnter={event => { event.currentTarget.style.backgroundColor = '#F1F5F9' }}
            onMouseLeave={event => { event.currentTarget.style.backgroundColor = '#F8F9FA' }}
          >
            <IconX size={14} color="#64748B" />
          </button>
        </div>

        <div style={styles.body}>
          <label
            htmlFor="csv-upload"
            style={styles.uploadCard}
            onMouseEnter={event => { event.currentTarget.style.borderColor = '#6366F1' }}
            onMouseLeave={event => { event.currentTarget.style.borderColor = '#E2E8F0' }}
          >
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <div style={styles.uploadIcon}><IconUpload size={20} color="#6366F1" /></div>
            <div style={styles.uploadTitle}>{fileName || 'Choose a CSV file'}</div>
            <div style={styles.uploadText}>Accepts comma-separated spreadsheet exports only</div>
          </label>

          <div style={styles.previewCard}>
            <div style={styles.previewHeader}>
              <div style={styles.previewTitle}>Preview</div>
              <div style={styles.previewMeta}>
                {fileName ? `${previewRows.length} of ${importedCount} rows shown` : 'First 10 rows will appear here'}
              </div>
            </div>

            {hasPreview ? (
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {mappedHeaders.map(header => (
                        <th
                          key={header.raw}
                          style={{
                            ...styles.th,
                            color: header.field ? '#0F172A' : '#94A3B8',
                          }}
                        >
                          {header.field ? FIELD_LABELS[header.field] : header.raw}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row, rowIndex) => (
                      <tr key={`${fileName}-${rowIndex}`}>
                        {mappedHeaders.map((header, columnIndex) => (
                          <td key={`${header.raw}-${rowIndex}`} style={styles.td}>
                            {row[columnIndex] || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyPreview />
            )}
          </div>
        </div>

        <div style={styles.footer}>
          <button
            type="button"
            style={{
              ...styles.confirmButton,
              ...(importing ? styles.confirmButtonLoading : {}),
              ...(success ? styles.confirmButtonSuccess : {}),
              opacity: hasPreview ? 1 : 0.5,
              cursor: hasPreview ? 'pointer' : 'not-allowed',
            }}
            disabled={!hasPreview || importing || success}
            onClick={handleConfirm}
          >
            {success && <IconCheck size={14} color="#F8F9FA" />}
            {buttonLabel}
          </button>
          <button
            type="button"
            style={styles.cancelLink}
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(15,23,42,0.42)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  modal: {
    width: '100%',
    maxWidth: '860px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '18px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.18)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '16px',
    padding: '24px 28px 20px',
    borderBottom: '1px solid #F1F5F9',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px',
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: '-0.02em',
    marginBottom: '8px',
  },
  subtext: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#64748B',
    maxWidth: '620px',
  },
  closeButton: {
    width: '34px',
    height: '34px',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    backgroundColor: '#F8F9FA',
    color: '#64748B',
    cursor: 'pointer',
    transition: 'background-color 150ms ease',
    flexShrink: 0,
  },
  body: {
    padding: '24px 28px',
    display: 'grid',
    gridTemplateColumns: '260px 1fr',
    gap: '20px',
    alignItems: 'start',
  },
  uploadCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    minHeight: '220px',
    border: '1px dashed #E2E8F0',
    borderRadius: '16px',
    backgroundColor: '#FAFAF8',
    textAlign: 'center',
    padding: '24px',
    cursor: 'pointer',
    transition: 'border-color 150ms ease',
  },
  uploadIcon: {
    width: '46px',
    height: '46px',
    borderRadius: '14px',
    backgroundColor: 'rgba(99,102,241,0.12)',
    color: '#6366F1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '24px',
  },
  uploadTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: '600',
    color: '#0F172A',
  },
  uploadText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#94A3B8',
    lineHeight: '1.5',
  },
  previewCard: {
    border: '1px solid #E2E8F0',
    borderRadius: '16px',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  previewHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '16px 18px',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: '#FAFAF8',
  },
  previewTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '700',
    color: '#0F172A',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  previewMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#94A3B8',
  },
  tableWrap: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '12px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: '#FFFFFF',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#0F172A',
    borderBottom: '1px solid #F5F4F0',
    whiteSpace: 'nowrap',
  },
  emptyPreview: {
    padding: '44px 24px 48px',
    textAlign: 'center',
  },
  emptyPreviewIcon: {
    width: '52px',
    height: '52px',
    borderRadius: '16px',
    margin: '0 auto 14px',
    backgroundColor: 'rgba(14,165,233,0.1)',
    color: '#0EA5E9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'DM Mono', monospace",
    fontSize: '14px',
    fontWeight: '700',
  },
  emptyPreviewTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '6px',
  },
  emptyPreviewText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#94A3B8',
    lineHeight: '1.6',
  },
  footer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '0 28px 28px',
  },
  confirmButton: {
    width: '100%',
    height: '46px',
    border: 'none',
    borderRadius: '10px',
    backgroundColor: '#0F172A',
    color: '#F8F9FA',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '0.01em',
    transition: 'background-color 150ms ease',
    overflow: 'hidden',
  },
  confirmButtonLoading: {
    background: 'linear-gradient(90deg, #0F172A 20%, #333330 50%, #0F172A 80%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 0.8s ease infinite',
  },
  confirmButtonSuccess: {
    backgroundColor: '#0EA5E9',
  },
  cancelLink: {
    border: 'none',
    backgroundColor: 'transparent',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#64748B',
    textDecoration: 'underline',
    cursor: 'pointer',
    alignSelf: 'center',
  },
}
