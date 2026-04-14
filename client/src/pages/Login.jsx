import React from 'react'

export default function Login() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--gradient-hero)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-4)',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 420,
        textAlign: 'center',
      }}>
        {/* Logo */}
        <div style={{
          width: 72, height: 72,
          background: 'var(--gradient-brand)',
          borderRadius: 20,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 36,
          margin: '0 auto var(--space-6)',
          boxShadow: '0 16px 48px var(--color-primary-glow)',
        }}>
          🎓
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
          Welcome to <span className="text-gradient">Darsak AI</span>
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-8)', lineHeight: 1.6 }}>
          Your AI-powered study assistant. Connect your Google Classroom
          and let Claude help you master your coursework.
        </p>

        {/* Feature pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', justifyContent: 'center', marginBottom: 'var(--space-8)' }}>
          {['📚 Google Classroom', '🤖 Claude AI', '📄 PDF Analysis'].map(f => (
            <span key={f} style={{
              padding: '6px 14px',
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 20,
              fontSize: '0.8rem',
              color: 'var(--color-text-secondary)',
            }}>
              {f}
            </span>
          ))}
        </div>

        {/* Sign in button */}
        <a
          href="/api/auth/google"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-3)',
            width: '100%',
            height: 52,
            background: 'var(--color-bg-surface)',
            border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-text-primary)',
            fontSize: '1rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'border-color 0.2s, background 0.2s, transform 0.15s',
            cursor: 'pointer',
          }}
          onMouseOver={e => {
            e.currentTarget.style.borderColor = 'var(--color-primary)'
            e.currentTarget.style.background = 'var(--color-bg-elevated)'
            e.currentTarget.style.transform = 'translateY(-1px)'
          }}
          onMouseOut={e => {
            e.currentTarget.style.borderColor = 'var(--color-border)'
            e.currentTarget.style.background = 'var(--color-bg-surface)'
            e.currentTarget.style.transform = 'translateY(0)'
          }}
        >
          <GoogleIcon />
          Continue with Google
        </a>

        <p style={{ marginTop: 'var(--space-4)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          By signing in you agree to allow Darsak to read your Google Classroom courses.
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}
