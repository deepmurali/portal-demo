import { useEffect, useMemo, useState } from 'react'

const FIELD_LABELS = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  policy_type: 'Policy Type',
  coverage_amount: 'Coverage Amount',
  premium: 'Premium',
  status: 'Status',
}

const HEADER_MATCHERS = {
  name: ['name', 'full name', 'client name', 'prospect name'],
  email: ['email', 'email address'],
  phone: ['phone', 'phone number', 'mobile'],
  policy_type: ['policy', 'policy type', 'policy_type', 'plan'],
  coverage_amount: ['coverage', 'coverage amount', 'coverage_amount', 'face amount'],
  premium: ['premium', 'monthly premium', 'premium amount'],
  status: ['status', 'policy status', 'lead status'],
}

function normalizeHeader(value) {
  return value.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ')
}

function inferField(header) {
  const normalized = normalizeHeader(header)
  return Object.entries(HEADER_MATCHERS).find(([, patterns]) =>
    patterns.some(pattern => normalized === pattern || normalized.includes(pattern)),
  )?.[0] || null
}

function parseCsvLine(line) {
  const values = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const next = line[index + 1]

    if (char === '"' && inQuotes && next === '"') {
      current += '"'
      index += 1
      continue
    }

    if (char === '"') {
      inQuotes = !inQuotes
      continue
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    return {
      headers: [],
      rows: [],
      previewRows: [],
      mappedHeaders: [],
    }
  }

  const headers = parseCsvLine(lines[0])
  const rows = lines.slice(1).map(parseCsvLine)
  const mappedHeaders = headers.map(header => ({
    raw: header,
    field: inferField(header),
  }))

  return {
    headers,
    rows,
    previewRows: rows.slice(0, 10),
    mappedHeaders,
  }
}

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
    if (success) return `✓ ${importedCount} records imported successfully`
    if (importing) return 'Importing records…'
    return 'Confirm Import'
  }, [importedCount, importing, success])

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
            onMouseEnter={event => { event.currentTarget.style.backgroundColor = '#F0EDE6' }}
            onMouseLeave={event => { event.currentTarget.style.backgroundColor = '#FAF9F6' }}
          >
            ✕
          </button>
        </div>

        <div style={styles.body}>
          <label
            htmlFor="csv-upload"
            style={styles.uploadCard}
            onMouseEnter={event => { event.currentTarget.style.borderColor = '#C47F5A' }}
            onMouseLeave={event => { event.currentTarget.style.borderColor = '#E8E6DF' }}
          >
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <div style={styles.uploadIcon}>⇪</div>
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
                            color: header.field ? '#1A1A18' : '#9B9A93',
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
    backgroundColor: 'rgba(26,26,24,0.42)',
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
    border: '1px solid #E8E6DF',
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
    borderBottom: '1px solid #F0EDE6',
  },
  title: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: '26px',
    fontWeight: '600',
    color: '#1A1A18',
    letterSpacing: '-0.02em',
    marginBottom: '8px',
  },
  subtext: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#6B6A63',
    maxWidth: '620px',
  },
  closeButton: {
    width: '34px',
    height: '34px',
    border: '1px solid #E8E6DF',
    borderRadius: '8px',
    backgroundColor: '#FAF9F6',
    color: '#6B6A63',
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
    border: '1px dashed #E8E6DF',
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
    backgroundColor: 'rgba(196,127,90,0.12)',
    color: '#C47F5A',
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
    color: '#1A1A18',
  },
  uploadText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '12px',
    color: '#9B9A93',
    lineHeight: '1.5',
  },
  previewCard: {
    border: '1px solid #E8E6DF',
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
    borderBottom: '1px solid #F0EDE6',
    backgroundColor: '#FAFAF8',
  },
  previewTitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    fontWeight: '700',
    color: '#1A1A18',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  previewMeta: {
    fontFamily: "'DM Mono', monospace",
    fontSize: '11px',
    color: '#9B9A93',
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
    borderBottom: '1px solid #F0EDE6',
    backgroundColor: '#FFFFFF',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 16px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#1A1A18',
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
    backgroundColor: 'rgba(45,106,79,0.1)',
    color: '#2D6A4F',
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
    color: '#1A1A18',
    marginBottom: '6px',
  },
  emptyPreviewText: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#9B9A93',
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
    backgroundColor: '#1A1A18',
    color: '#FAF9F6',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '0.01em',
    transition: 'background-color 150ms ease',
    overflow: 'hidden',
  },
  confirmButtonLoading: {
    background: 'linear-gradient(90deg, #1A1A18 20%, #333330 50%, #1A1A18 80%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 0.8s ease infinite',
  },
  confirmButtonSuccess: {
    backgroundColor: '#2D6A4F',
  },
  cancelLink: {
    border: 'none',
    backgroundColor: 'transparent',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '13px',
    color: '#6B6A63',
    textDecoration: 'underline',
    cursor: 'pointer',
    alignSelf: 'center',
  },
}
