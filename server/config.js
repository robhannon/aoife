import path from 'node:path'
import crypto from 'node:crypto'

const root = path.resolve(import.meta.dirname, '..')
const norm = (v) => (v ? v.trim().toLowerCase() : undefined)

export function loadConfig(env = process.env) {
  const prod = env.NODE_ENV === 'production'
  const cfg = {
    prod,
    port: Number(env.PORT || 3000),
    root,
    dataDir: path.resolve(env.DATA_DIR || path.join(root, 'data')),
    photosDir: path.join(root, 'photos'),
    distDir: path.join(root, 'dist'),
    contentFile: path.join(root, 'content', 'content.json'),
    adminEmail: norm(env.ADMIN_EMAIL),
    guestEmail: norm(env.GUEST_EMAIL),
    secret: env.SESSION_SECRET,
    smtpUrl: env.SMTP_URL,
    mailFrom: env.MAIL_FROM,
    devCode: prod ? undefined : env.DEV_CODE,
    devAutoLogin: prod ? undefined : env.DEV_AUTO_LOGIN,
    trustProxy: env.TRUST_PROXY,
    emailCooldownMs: Number(env.EMAIL_COOLDOWN_MS ?? 30_000),
    ipLimitPerHour: Number(env.IP_LIMIT_PER_HOUR ?? 10),
  }

  if (!cfg.adminEmail) throw new Error('ADMIN_EMAIL is required')
  if (prod) {
    const missing = []
    if (!cfg.secret || cfg.secret.length < 32) missing.push('SESSION_SECRET (32+ chars)')
    if (!cfg.smtpUrl) missing.push('SMTP_URL')
    if (!cfg.mailFrom) missing.push('MAIL_FROM')
    if (missing.length) throw new Error(`Missing required settings: ${missing.join(', ')}`)
  } else if (!cfg.secret) {
    cfg.secret = crypto.randomBytes(32).toString('hex')
  }
  return cfg
}
