import cors from 'cors'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const authCookieName = 'train_session'
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000
const passwordKeyLength = 64
const passwordOptions = { maxmem: 64 * 1024 * 1024 }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[0-9+()\-\s]{7,20}$/

function hashSessionToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

async function hashPassword(password, salt) {
  const hash = await scrypt(password, salt, passwordKeyLength, passwordOptions)
  return hash.toString('hex')
}

async function verifyPassword(password, user) {
  const expectedHash = Buffer.from(user.password_hash, 'hex')
  const actualHash = Buffer.from(
    await scrypt(password, Buffer.from(user.password_salt, 'hex'), expectedHash.length, passwordOptions),
  )

  return actualHash.length === expectedHash.length && timingSafeEqual(actualHash, expectedHash)
}

function hashDummyPassword(password) {
  return scrypt(password, Buffer.alloc(16), passwordKeyLength, passwordOptions)
}

function readSessionToken(request) {
  const prefix = `${authCookieName}=`
  const cookie = request.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))

  return cookie ? cookie.slice(prefix.length) : null
}

function createAuthLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many authentication attempts. Please try again later.' },
  })
}

export function createApp({
  database,
  allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  secureCookies = process.env.NODE_ENV === 'production',
  cookieSameSite = process.env.AUTH_COOKIE_SAME_SITE || 'lax',
} = {}) {
  if (!database) {
    throw new Error('A database connection is required to create the authentication API.')
  }

  const app = express()
  const origins = new Set(allowedOrigins)
  const authLimiter = createAuthLimiter()
  const cookieSecure = secureCookies || cookieSameSite === 'none'

  if (!['strict', 'lax', 'none'].includes(cookieSameSite)) {
    throw new Error('AUTH_COOKIE_SAME_SITE must be strict, lax, or none.')
  }

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({
    origin(origin, callback) {
      callback(null, !origin || origins.has(origin))
    },
    credentials: true,
  }))
  app.use(express.json({ limit: '10kb' }))

  app.get('/api/health', (request, response) => {
    response.json({ status: 'ok' })
  })

  app.post('/api/auth/signup', authLimiter, async (request, response) => {
    const body = request.body ?? {}
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    const digitCount = phoneNumber.replace(/\D/g, '').length

    if (fullName.length < 2 || fullName.length > 100) {
      return response.status(400).json({ message: 'Full name must be between 2 and 100 characters.' })
    }

    if (email.length > 254 || !emailPattern.test(email)) {
      return response.status(400).json({ message: 'Enter a valid email address.' })
    }

    if (!phonePattern.test(phoneNumber) || digitCount < 7 || digitCount > 15) {
      return response.status(400).json({ message: 'Enter a valid phone number.' })
    }

    if (password.length < 8 || password.length > 128) {
      return response.status(400).json({ message: 'Password must be between 8 and 128 characters.' })
    }

    const existingUser = database.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existingUser) {
      return response.status(409).json({ message: 'An account with that email already exists.' })
    }

    const salt = randomBytes(16)
    const passwordHash = await hashPassword(password, salt)

    try {
      database.prepare(`
        INSERT INTO users (id, full_name, email, phone_number, password_hash, password_salt, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(randomUUID(), fullName, email, phoneNumber, passwordHash, salt.toString('hex'), Date.now())
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return response.status(409).json({ message: 'An account with that email already exists.' })
      }

      throw error
    }

    return response.status(201).json({ message: 'Account created successfully. You can now log in.' })
  })

  app.post('/api/auth/login', authLimiter, async (request, response) => {
    const body = request.body ?? {}
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!emailPattern.test(email) || password.length === 0 || password.length > 128) {
      return response.status(400).json({ message: 'Enter a valid email address and password.' })
    }

    const user = database.prepare(`
      SELECT id, full_name, email, phone_number, password_hash, password_salt
      FROM users
      WHERE email = ?
    `).get(email)

    const passwordMatches = user
      ? await verifyPassword(password, user)
      : await hashDummyPassword(password).then(() => false)

    if (!passwordMatches) {
      return response.status(401).json({ message: 'Email or password is incorrect.' })
    }

    const token = randomBytes(32).toString('base64url')
    const expiresAt = Date.now() + sessionDurationMs
    database.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
    database.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .run(hashSessionToken(token), user.id, expiresAt)

    response.cookie(authCookieName, token, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSameSite,
      path: '/api/auth',
      maxAge: sessionDurationMs,
    })

    return response.json({ message: 'Login successful.' })
  })

  app.get('/api/auth/me', (request, response) => {
    const token = readSessionToken(request)
    if (!token) {
      return response.status(401).json({ message: 'You are not logged in.' })
    }

    const user = database.prepare(`
      SELECT users.id, users.full_name AS fullName, users.email, users.phone_number AS phoneNumber
      FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hashSessionToken(token), Date.now())

    if (!user) {
      return response.status(401).json({ message: 'Your session has expired. Please log in again.' })
    }

    return response.json({ user })
  })

  app.post('/api/auth/logout', (request, response) => {
    const token = readSessionToken(request)
    if (token) {
      database.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(token))
    }

    response.clearCookie(authCookieName, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSameSite,
      path: '/api/auth',
    })
    return response.json({ message: 'Logged out successfully.' })
  })

  app.use((error, request, response, next) => {
    console.error(error)
    if (response.headersSent) {
      return next(error)
    }

    return response.status(500).json({ message: 'The authentication service encountered an error.' })
  })

  return app
}
