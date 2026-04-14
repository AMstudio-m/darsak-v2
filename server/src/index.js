import express from 'express'
import session from 'express-session'
import passport from 'passport'
import path from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'

import './auth.js'
import authRoutes from './routes/authRoutes.js'
import classroomRoutes from './routes/classroomRoutes.js'
import uploadRoutes from './routes/uploadRoutes.js'
import chatRoutes from './routes/chatRoutes.js'

// --- Env checks ---
const required = ['SESSION_SECRET', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'ANTHROPIC_API_KEY']
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing required env var: ${key}`)
    process.exit(1)
  }
}

const PORT = parseInt(process.env.PORT) || 3001
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

// --- Middleware ---
app.use(cors({ origin: process.env.BASE_URL || true, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  },
}))

app.use(passport.initialize())
app.use(passport.session())

// --- API routes ---
app.use('/api/auth', authRoutes)
app.use('/api/classroom', classroomRoutes)
app.use('/api', uploadRoutes)
app.use('/api', chatRoutes)

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

// --- Static + SPA ---
const clientDist = path.join(__dirname, '../../client/dist')
app.use(express.static(clientDist))
app.use((_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'))
})

// --- Start ---
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Darsak v2 listening on port ${PORT}`)
})
