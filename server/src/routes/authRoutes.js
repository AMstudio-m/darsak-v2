import { Router } from 'express'
import passport from 'passport'

const router = Router()

// Kick off Google OAuth
router.get('/google', passport.authenticate('google', {
  scope: [
    'profile',
    'email',
    'https://www.googleapis.com/auth/classroom.courses.readonly',
    'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
    'https://www.googleapis.com/auth/classroom.coursework.students.readonly',
  ],
  accessType: 'offline',
  prompt: 'consent',
}))

// Google redirects here after authorization
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login?error=auth_failed' }),
  (req, res) => {
    res.redirect('/dashboard')
  }
)

// Return current user (used by frontend to check auth state)
router.get('/me', (req, res) => {
  if (!req.user) return res.status(401).json(null)
  const { id, name, email, photo } = req.user
  res.json({ id, name, email, photo })
})

// Logout
router.post('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) return next(err)
    req.session.destroy(() => {
      res.clearCookie('connect.sid')
      res.json({ ok: true })
    })
  })
})

export default router
