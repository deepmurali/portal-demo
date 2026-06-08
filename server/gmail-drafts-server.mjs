import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const PORT = Number(process.env.GMAIL_SERVER_PORT ?? 3001)
const HOST = process.env.GMAIL_SERVER_HOST ?? '127.0.0.1'
const TOKEN_FILE = resolve(process.env.GMAIL_TOKEN_FILE ?? '.gmail-token.json')
const GMAIL_SCOPE = 'https://www.googleapis.com/auth/gmail.compose'
const DEMO_ORIGIN = process.env.DEMO_ORIGIN ?? 'http://localhost:5173'
const ALLOWED_ORIGINS = new Set([
  DEMO_ORIGIN,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
])

let oauthState = null

loadDotEnv()

function loadDotEnv() {
  const envPath = resolve('.env')
  if (!existsSync(envPath)) return

  const lines = readFileSync(envPath, 'utf8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) continue

    const key = trimmed.slice(0, eqIndex).trim()
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '')
    if (key && !process.env[key]) process.env[key] = value
  }
}

function getConfig() {
  return {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI ?? `http://localhost:${PORT}/auth/google/callback`,
  }
}

function assertConfig() {
  const config = getConfig()
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key)

  if (missing.length) {
    throw new Error(`Missing Gmail OAuth config: ${missing.join(', ')}`)
  }

  return config
}

function readToken() {
  if (!existsSync(TOKEN_FILE)) return null
  return JSON.parse(readFileSync(TOKEN_FILE, 'utf8'))
}

function writeToken(token) {
  writeFileSync(TOKEN_FILE, JSON.stringify(token, null, 2))
}

function getCorsOrigin(req) {
  const origin = req.headers.origin
  if (origin && ALLOWED_ORIGINS.has(origin)) return origin
  return DEMO_ORIGIN
}

function sendJson(req, res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json',
    'access-control-allow-origin': getCorsOrigin(req),
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
  })
  res.end(JSON.stringify(body))
}

function sendHtml(res, status, body) {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8' })
  res.end(body)
}

function readJson(req) {
  return new Promise((resolveBody, reject) => {
    let data = ''
    req.on('data', chunk => { data += chunk })
    req.on('end', () => {
      try {
        resolveBody(data ? JSON.parse(data) : {})
      } catch (err) {
        reject(err)
      }
    })
  })
}

function buildAuthUrl() {
  const config = assertConfig()
  oauthState = randomBytes(16).toString('hex')

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: GMAIL_SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state: oauthState,
  })

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

async function exchangeCodeForToken(code) {
  const config = assertConfig()
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
    grant_type: 'authorization_code',
    code,
  })

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  })

  const token = await res.json()
  if (!res.ok) throw new Error(token.error_description ?? token.error ?? `HTTP ${res.status}`)

  const previous = readToken()
  const merged = {
    ...previous,
    ...token,
    refresh_token: token.refresh_token ?? previous?.refresh_token,
    expiry_date: Date.now() + token.expires_in * 1000,
  }

  writeToken(merged)
  return merged
}

async function getAccessToken() {
  const config = assertConfig()
  const token = readToken()
  if (!token?.refresh_token) {
    const authUrl = buildAuthUrl()
    const err = new Error('Gmail is not connected. Connect the demo agent mailbox first.')
    err.status = 401
    err.authUrl = authUrl
    throw err
  }

  if (token.access_token && token.expiry_date && token.expiry_date > Date.now() + 60_000) {
    return token.access_token
  }

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: token.refresh_token,
    grant_type: 'refresh_token',
  })

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  })

  const refreshed = await res.json()
  if (!res.ok) throw new Error(refreshed.error_description ?? refreshed.error ?? `HTTP ${res.status}`)

  const merged = {
    ...token,
    ...refreshed,
    refresh_token: token.refresh_token,
    expiry_date: Date.now() + refreshed.expires_in * 1000,
  }

  writeToken(merged)
  return merged.access_token
}

function encodeHeader(value) {
  if (/^[\x00-\x7F]*$/.test(value)) return value
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`
}

function base64Url(value) {
  return Buffer.from(value, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function buildMimeMessage({ to, subject, body }) {
  return [
    `To: ${to}`,
    `Subject: ${encodeHeader(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    body,
  ].join('\r\n')
}

async function createDraft(payload) {
  const { to, subject, body } = payload
  if (!to || !subject || !body) {
    throw new Error('Draft requires to, subject, and body.')
  }

  const accessToken = await getAccessToken()
  const raw = base64Url(buildMimeMessage({ to, subject, body }))

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${accessToken}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ message: { raw } }),
  })

  const draft = await res.json()
  if (!res.ok) throw new Error(draft.error?.message ?? `HTTP ${res.status}`)
  return draft
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`)

    if (req.method === 'OPTIONS') {
      sendJson(req, res, 200, {})
      return
    }

    if (req.method === 'GET' && url.pathname === '/health') {
      sendJson(req, res, 200, { ok: true, connected: Boolean(readToken()?.refresh_token) })
      return
    }

    if (req.method === 'GET' && url.pathname === '/auth/google') {
      res.writeHead(302, { location: buildAuthUrl() })
      res.end()
      return
    }

    if (req.method === 'GET' && url.pathname === '/auth/google/callback') {
      const code = url.searchParams.get('code')
      const state = url.searchParams.get('state')

      if (!code) throw new Error('Google did not return an authorization code.')
      if (oauthState && state !== oauthState) throw new Error('OAuth state mismatch.')

      await exchangeCodeForToken(code)
      oauthState = null

      sendHtml(res, 200, `
        <main style="font-family: system-ui, sans-serif; padding: 40px; line-height: 1.5;">
          <h1>Gmail connected</h1>
          <p>The demo agent mailbox is connected. You can close this tab and return to the Visionary Financial portal.</p>
        </main>
      `)
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/gmail/drafts') {
      const payload = await readJson(req)
      const draft = await createDraft(payload)
      sendJson(req, res, 200, {
        ok: true,
        draftId: draft.id,
        messageId: draft.message?.id,
        to: payload.to,
        subject: payload.subject,
      })
      return
    }

    sendJson(req, res, 404, { ok: false, error: 'Not found' })
  } catch (err) {
    sendJson(req, res, err.status ?? 500, {
      ok: false,
      error: err.message,
      authUrl: err.authUrl,
    })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Gmail draft demo server running at http://${HOST}:${PORT}`)
  console.log(`Connect Gmail at http://localhost:${PORT}/auth/google`)
})
