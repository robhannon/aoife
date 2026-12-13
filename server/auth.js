import crypto from 'node:crypto'

const COOKIE = 'session'
const SESSION_MS = 30 * 24 * 60 * 60 * 1000
const CODE_MS = 10 * 60 * 1000
const MAX_ATTEMPTS = 5

const sha256 = (s) => crypto.createHash('sha256').update(s).digest()

function allow(map, key, limit, windowMs) {
  const now = Date.now()
  const hits = (map.get(key) || []).filter((t) => now - t < windowMs)
  if (hits.length >= limit) {
    map.set(key, hits)
    return false
  }
  hits.push(now)
  map.set(key, hits)
  return true
}

export function createAuth(cfg, mailer) {
  const codes = new Map()
  const perEmail = new Map()
  const perIp = new Map()
  const failures = new Map()

  const cleanup = setInterval(() => {
    const now = Date.now()
    for (const [email, c] of codes) if (c.expires < now) codes.delete(email)
    for (const map of [perEmail, perIp, failures]) {
      for (const [k, hits] of map) if (hits.every((t) => now - t > 3600_000)) map.delete(k)
    }
  }, 10 * 60 * 1000)
  cleanup.unref()

  const emailFor = (who) => (who === 'admin' ? cfg.adminEmail : who === 'guest' ? cfg.guestEmail : undefined)

  const roleFor = (email) => {
    if (email === cfg.adminEmail) return 'admin'
    if (cfg.guestEmail && email === cfg.guestEmail) return 'guest'
    return null
  }

  const mac = (body) => crypto.createHmac('sha256', cfg.secret).update(body).digest('base64url')

  const sign = (email) => {
    const body = Buffer.from(JSON.stringify({ email, exp: Date.now() + SESSION_MS })).toString('base64url')
    return `${body}.${mac(body)}`
  }

  const readCookie = (req) => {
    const header = req.headers.cookie || ''
    for (const part of header.split(';')) {
      const [name, ...rest] = part.trim().split('=')
      if (name === COOKIE) return rest.join('=')
    }
    return null
  }

  const autoLogin = () => {
    const email = cfg.devAutoLogin === 'admin' ? cfg.adminEmail : cfg.devAutoLogin === 'guest' ? cfg.guestEmail : null
    const role = email && roleFor(email)
    return role ? { email, role } : null
  }

  const sessionFrom = (req) => {
    const token = readCookie(req)
    if (!token) return autoLogin()
    const [body, sig] = token.split('.')
    if (!body || !sig) return null
    const expected = Buffer.from(mac(body))
    const given = Buffer.from(sig)
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null
    try {
      const { email, exp } = JSON.parse(Buffer.from(body, 'base64url').toString())
      const role = roleFor(email)
      if (!role || exp < Date.now()) return null
      return { email, role }
    } catch {
      return null
    }
  }

  const setCookie = (res, value, maxAgeSec) => {
    const flags = ['HttpOnly', 'SameSite=Lax', 'Path=/', `Max-Age=${maxAgeSec}`]
    if (cfg.prod) flags.push('Secure')
    res.setHeader('Set-Cookie', `${COOKIE}=${value}; ${flags.join('; ')}`)
  }

  return {
    sessionFrom,

    async requestCode(who, ip) {
      if (!allow(perIp, ip, cfg.ipLimitPerHour, 3600_000)) return { limited: true }
      const email = emailFor(who)
      if (!email) return {}
      if (!allow(perEmail, email, 1, cfg.emailCooldownMs)) return { limited: true }
      const code = cfg.devCode || String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
      codes.set(email, { hash: sha256(code), expires: Date.now() + CODE_MS, attempts: 0 })
      try {
        await mailer.sendCode(email, code)
      } catch (err) {
        console.error('failed to send sign-in email:', err.message)
      }
      return {}
    },

    verify(who, code, res) {
      const email = emailFor(who)
      const entry = email && codes.get(email)
      if (!entry || entry.expires < Date.now()) return false
      const now = Date.now()
      const recent = (failures.get(email) || []).filter((t) => now - t < 3600_000)
      if (recent.length >= 10) return false
      entry.attempts += 1
      if (entry.attempts > MAX_ATTEMPTS) {
        codes.delete(email)
        return false
      }
      if (!crypto.timingSafeEqual(sha256(String(code)), entry.hash)) {
        failures.set(email, [...recent, now])
        return false
      }
      codes.delete(email)
      setCookie(res, sign(email), SESSION_MS / 1000)
      return true
    },

    logout(res) {
      setCookie(res, '', 0)
    },

    requireAuth(req, res, next) {
      const session = sessionFrom(req)
      if (!session) return res.status(401).json({ error: 'Sign in required' })
      req.session = session
      next()
    },

    requireAdmin(req, res, next) {
      if (req.session?.role !== 'admin') return res.status(403).json({ error: 'Admins only' })
      next()
    },
  }
}
