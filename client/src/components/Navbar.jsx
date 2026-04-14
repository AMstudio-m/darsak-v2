import React from 'react'
import { Link, useLocation } from 'wouter'

export default function Navbar({ user, onLogout }) {
  const [location] = useLocation()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    onLogout()
    window.location.href = '/login'
  }

  return (
    <nav style={{
      background: 'var(--color-bg-surface)',
      borderBottom: '1px solid var(--color-border)',
      padding: '0 var(--space-6)',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', textDecoration: 'none' }}>
        <div style={{
          width: 32, height: 32,
          background: 'var(--gradient-brand)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16,
        }}>🎓</div>
        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
          Darsak <span className="text-gradient">AI</span>
        </span>
      </Link>

      {/* Nav Links */}
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <NavLink href="/dashboard" active={location === '/dashboard'}>Dashboard</NavLink>
        <NavLink href="/chat" active={location === '/chat'}>Chat</NavLink>
      </div>

      {/* User + Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        {user?.photo && (
          <img
            src={user.photo}
            alt={user.name}
            style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid var(--color-border)' }}
          />
        )}
        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{user?.name}</span>
        <button className="btn-ghost" onClick={handleLogout} style={{ fontSize: '0.875rem' }}>
          Sign out
        </button>
      </div>
    </nav>
  )
}

function NavLink({ href, children, active }) {
  return (
    <Link href={href} style={{
      padding: '6px 14px',
      borderRadius: 'var(--radius-sm)',
      fontSize: '0.875rem',
      fontWeight: 500,
      color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
      background: active ? 'var(--color-bg-elevated)' : 'transparent',
      transition: 'color 0.2s, background 0.2s',
      textDecoration: 'none',
    }}>
      {children}
    </Link>
  )
}
