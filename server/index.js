/* eslint-disable @typescript-eslint/no-var-requires */
'use strict'

const express = require('express')
const cors    = require('cors')
const fs      = require('fs')
const path    = require('path')

const app          = express()
const PORT         = process.env.PORT || 3001
const SESSION_FILE = path.join(__dirname, 'session.json')
const DATA_FILE    = path.join(__dirname, 'data', 'bundleData.json')

// ── Middleware ──────────────────────────────────────────────────────────────

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '1mb' }))

// ── Load seed data once ─────────────────────────────────────────────────────

let bundleData
try {
  bundleData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))
} catch (err) {
  console.error('❌  Could not read bundleData.json:', err.message)
  process.exit(1)
}

// ── Routes ──────────────────────────────────────────────────────────────────

/** GET /api/bundle-data
 *  Returns the full product catalogue + initial state.
 */
app.get('/api/bundle-data', (_req, res) => {
  res.json(bundleData)
})

/** POST /api/save-configuration
 *  Persists { quantities, selectedVariants, activeStep } to session.json.
 */
app.post('/api/save-configuration', (req, res) => {
  const { quantities, selectedVariants, activeStep } = req.body

  if (!quantities || typeof quantities !== 'object') {
    return res.status(400).json({ error: 'Invalid payload: quantities required' })
  }

  const payload = {
    quantities,
    selectedVariants: selectedVariants || {},
    activeStep:       activeStep       || 1,
    savedAt:          new Date().toISOString(),
  }

  try {
    fs.writeFileSync(SESSION_FILE, JSON.stringify(payload, null, 2), 'utf-8')
    res.json({ success: true, savedAt: payload.savedAt })
  } catch (err) {
    console.error('Save error:', err)
    res.status(500).json({ error: 'Failed to persist configuration' })
  }
})

/** GET /api/load-configuration
 *  Returns the last saved configuration or { found: false }.
 */
app.get('/api/load-configuration', (_req, res) => {
  if (!fs.existsSync(SESSION_FILE)) {
    return res.json({ found: false })
  }
  try {
    const config = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf-8'))
    res.json({ found: true, ...config })
  } catch {
    res.json({ found: false })
  }
})

// ── Start ───────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚀  Bundle Builder API → http://localhost:${PORT}`)
  console.log('   GET  /api/bundle-data')
  console.log('   POST /api/save-configuration')
  console.log('   GET  /api/load-configuration\n')
})
