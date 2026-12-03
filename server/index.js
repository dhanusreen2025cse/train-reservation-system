import 'dotenv/config'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
import { createDatabase } from './db.js'

const serverDirectory = dirname(fileURLToPath(import.meta.url))
const databasePath = process.env.DATABASE_PATH
  ? resolve(process.env.DATABASE_PATH)
  : resolve(serverDirectory, 'data', 'auth.sqlite')
const port = Number(process.env.PORT || 3000)
const database = createDatabase(databasePath)
const app = createApp({ database })
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Authentication API listening on http://localhost:${port}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      database.close()
      process.exit(0)
    })
  })
}
