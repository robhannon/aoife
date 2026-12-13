import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import express from 'express'
import { loadConfig } from './config.js'
import { createMailer } from './mailer.js'
import { createAuth } from './auth.js'
import { createStore } from './store.js'

const IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

function sniff(buf) {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buf.subarray(0, 4).toString() === 'GIF8') return 'image/gif'
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'image/webp'
  return null
}

const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const SRC = /^\/(photos|uploads)\/([^/]+)$/

export function createApp(cfg) {
  const app = express()
  const content = JSON.parse(fs.readFileSync(cfg.contentFile, 'utf8'))
  const store = createStore(cfg.dataDir)
  const auth = createAuth(cfg, createMailer(cfg))
  const uploadsDir = path.join(cfg.dataDir, 'uploads')
  const dirs = { photos: cfg.photosDir, uploads: uploadsDir }

  app.disable('x-powered-by')
  if (cfg.trustProxy) app.set('trust proxy', /^\d+$/.test(cfg.trustProxy) ? Number(cfg.trustProxy) : cfg.trustProxy)

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'same-origin')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    )
    next()
  })

  app.get('/api/health', (req, res) => res.json({ ok: true }))

  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD'].includes(req.method)) return next()
    if (req.get('x-requested-with') !== 'fetch') return res.status(400).json({ error: 'Bad request' })
    next()
  })
  app.use('/api', express.json({ limit: '200kb' }))

  app.post('/api/auth/request', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    if (!email || email.length > 254) return res.status(400).json({ error: 'Enter an email' })
    const result = await auth.requestCode(email, req.ip)
    if (result.limited) return res.status(429).json({ error: 'Too many requests. Try again soon.' })
    res.json({ ok: true })
  })

  app.post('/api/auth/verify', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : ''
    if (!email || !/^\d{6}$/.test(code) || !auth.verify(email, code, res)) {
      return res.status(401).json({ error: 'Invalid or expired code' })
    }
    res.json({ ok: true })
  })

  app.post('/api/auth/logout', (req, res) => {
    auth.logout(res)
    res.json({ ok: true })
  })

  app.get('/api/content', auth.requireAuth, (req, res) => {
    const trips = content.trips.map((trip) => ({ ...trip, photos: store.getPhotos(trip.id) ?? trip.photos }))
    res.setHeader('Cache-Control', 'no-store')
    res.json({ role: req.session.role, site: content.site, screens: content.screens ?? [], trips, finale: content.finale })
  })

  const photoExists = (src) => {
    const m = SRC.exec(src)
    if (!m || !SAFE_NAME.test(m[2])) return false
    try {
      return fs.statSync(path.join(dirs[m[1]], m[2])).isFile()
    } catch {
      return false
    }
  }

  app.put('/api/admin/trips/:id/photos', auth.requireAuth, auth.requireAdmin, (req, res) => {
    const trip = content.trips.find((t) => t.id === req.params.id)
    const photos = req.body?.photos
    if (!trip) return res.status(404).json({ error: 'Unknown trip' })
    if (!Array.isArray(photos) || photos.length > 300) return res.status(400).json({ error: 'Bad photos list' })
    const clean = []
    for (const p of photos) {
      if (typeof p?.src !== 'string' || typeof p?.caption !== 'string' || p.caption.length > 300 || !photoExists(p.src)) {
        return res.status(400).json({ error: 'Bad photo entry' })
      }
      clean.push({ src: p.src, caption: p.caption })
    }
    store.setPhotos(trip.id, clean)
    res.json({ ok: true })
  })

  app.post(
    '/api/admin/uploads',
    auth.requireAuth,
    auth.requireAdmin,
    express.raw({ type: Object.keys(IMAGE_TYPES), limit: '15mb' }),
    (req, res) => {
      const body = req.body
      const type = Buffer.isBuffer(body) ? sniff(body) : null
      if (!type || type !== req.get('content-type')) return res.status(415).json({ error: 'Use a JPG, PNG, WebP or GIF' })
      const name = `${crypto.randomUUID()}.${IMAGE_TYPES[type]}`
      fs.writeFileSync(path.join(uploadsDir, name), body)
      res.json({ src: `/uploads/${name}` })
    },
  )

  for (const [mount, dir] of Object.entries(dirs)) {
    app.use(
      `/${mount}`,
      auth.requireAuth,
      express.static(dir, { dotfiles: 'ignore', index: false, setHeaders: (res) => res.setHeader('Cache-Control', 'private, max-age=3600') }),
    )
  }

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

  if (fs.existsSync(cfg.distDir)) {
    app.use(express.static(cfg.distDir, { index: false }))
    app.get('*', (req, res) => res.sendFile(path.join(cfg.distDir, 'index.html')))
  }

  return { app, store }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cfg = loadConfig()
  const { app, store } = createApp(cfg)
  const server = app.listen(cfg.port, () => console.log(`listening on http://localhost:${cfg.port}`))
  const shutdown = () => {
    store.flush()
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 3000).unref()
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}
