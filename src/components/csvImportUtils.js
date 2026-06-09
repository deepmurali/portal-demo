export const FIELD_LABELS = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  policy_type: 'Policy Type',
  coverage_amount: 'Coverage Amount',
  premium: 'Premium',
  status: 'Status',
}

export const HEADER_MATCHERS = {
  name: ['name', 'full name', 'client name', 'prospect name'],
  email: ['email', 'email address'],
  phone: ['phone', 'phone number', 'mobile'],
  policy_type: ['policy', 'policy type', 'policy_type', 'plan'],
  coverage_amount: ['coverage', 'coverage amount', 'coverage_amount', 'face amount'],
  premium: ['premium', 'monthly premium', 'premium amount'],
  status: ['status', 'policy status', 'lead status'],
}

export function normalizeHeader(value) {
  return value.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ')
}

export function inferField(header) {
  const normalized = normalizeHeader(header)
  return Object.entries(HEADER_MATCHERS).find(([, patterns]) =>
    patterns.some(pattern => normalized === pattern || normalized.includes(pattern)),
  )?.[0] || null
}

export function parseCsvLine(line) {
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

export function parseCsv(text) {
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
