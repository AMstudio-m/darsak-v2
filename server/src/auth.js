import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'

const SCOPES = [
  'profile',
  'email',
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.students.readonly',
]

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: `${process.env.BASE_URL || ''}/api/auth/google/callback`,
    scope: SCOPES,
  },
  function verify(_accessToken, _refreshToken, profile, done) {
    // Store tokens + profile in session via serialization
    const user = {
      id: profile.id,
      name: profile.displayName,
      email: profile.emails?.[0]?.value,
      photo: profile.photos?.[0]?.value,
      accessToken: _accessToken,
      refreshToken: _refreshToken,
    }
    return done(null, user)
  }
))

passport.serializeUser((user, done) => done(null, user))
passport.deserializeUser((user, done) => done(null, user))
