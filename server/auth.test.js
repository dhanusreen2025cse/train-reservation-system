import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createApp } from './app.js'
import { createDatabase } from './db.js'

let database
let server
let apiUrl

before(async () => {
  database = createDatabase(':memory:')
  server = createApp({ database, allowedOrigins: [] }).listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  apiUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve) => server.close(resolve))
  database.close()
})

test('signup, login, session lookup, and logout work without storing a plain-text password', async () => {
  const signupResponse = await fetch(`${apiUrl}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Test Passenger',
      email: 'passenger@example.com',
      phoneNumber: '+1 555 010 1234',
      password: 'train1234',
    }),
  })
  assert.equal(signupResponse.status, 201)
  assert.match((await signupResponse.json()).message, /successfully/i)

  const storedUser = database.prepare('SELECT * FROM users WHERE email = ?').get('passenger@example.com')
  assert.ok(storedUser.password_hash)
  assert.notEqual(storedUser.password_hash, 'train1234')
  assert.notEqual(storedUser.password_salt, 'train1234')

  const duplicateResponse = await fetch(`${apiUrl}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Another Passenger',
      email: 'PASSENGER@example.com',
      phoneNumber: '+1 555 010 4321',
      password: 'train1234',
    }),
  })
  assert.equal(duplicateResponse.status, 409)

  const invalidLoginResponse = await fetch(`${apiUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'passenger@example.com', password: 'not-the-password' }),
  })
  assert.equal(invalidLoginResponse.status, 401)

  const loginResponse = await fetch(`${apiUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'PASSENGER@example.com', password: 'train1234' }),
  })
  assert.equal(loginResponse.status, 200)
  const setCookieHeader = loginResponse.headers.get('set-cookie')
  const sessionCookie = setCookieHeader.split(';')[0]
  assert.match(setCookieHeader, /HttpOnly/i)
  assert.match(setCookieHeader, /SameSite=Lax/i)

  const profileResponse = await fetch(`${apiUrl}/api/auth/me`, {
    headers: { Cookie: sessionCookie },
  })
  assert.equal(profileResponse.status, 200)
  assert.deepEqual((await profileResponse.json()).user, {
    id: storedUser.id,
    fullName: 'Test Passenger',
    email: 'passenger@example.com',
    phoneNumber: '+1 555 010 1234',
  })

  const logoutResponse = await fetch(`${apiUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: sessionCookie },
  })
  assert.equal(logoutResponse.status, 200)

  const expiredProfileResponse = await fetch(`${apiUrl}/api/auth/me`, {
    headers: { Cookie: sessionCookie },
  })
  assert.equal(expiredProfileResponse.status, 401)
})
