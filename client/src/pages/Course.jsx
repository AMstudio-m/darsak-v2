import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'wouter'

export default function Course({ courseId }) {
  const [course, setCourse] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [, navigate] = useLocation()

  useEffect(() => {
    setLoading(true)
    Promise.all([
      fetch(`/api/classroom/courses/${courseId}`).then(r => r.ok ? r.json() : null),
      fetch(`/api/classroom/courses/${courseId}/assignments`).then(r => r.ok ? r.json() : []),
    ])
      .then(([c, a]) => {
        setCourse(c)
        setAssignments(Array.isArray(a) ? a : [])
        setLoading(false)
      })
      .catch(e => { setError('Failed to load course data'); setLoading(false) })
  }, [courseId])

  function handleChatAbout(assignment) {
    // Store context in session via API then navigate to chat
    fetch('/api/chat/context', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'assignment',
        text: `Course: ${course?.name || courseId}\nAssignment: ${assignment.title}\n${assignment.description || ''}`,
        label: assignment.title,
      }),
    }).then(() => navigate('/chat'))
  }

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)', color: 'var(--color-text-secondary)' }}>
        <div className="spinner" /> Loading course…
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-base)', padding: 'var(--space-8) var(--space-6)' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* Breadcrumb */}
        <div style={{ marginBottom: 'var(--space-5)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '0.875rem' }}>
          <Link href="/dashboard" style={{ color: 'var(--color-text-secondary)' }}>Dashboard</Link>
          <span style={{ color: 'var(--color-text-muted)' }}>/</span>
          <span style={{ color: 'var(--color-text-primary)' }}>{course?.name || courseId}</span>
        </div>

        {/* Header */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            {course?.name || 'Course'}
          </h1>
          {course?.section && (
            <p style={{ color: 'var(--color-text-secondary)' }}>{course.section}</p>
          )}
        </div>

        {error && (
          <div style={{ padding: 'var(--space-5)', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-md)', color: 'var(--color-error)', marginBottom: 'var(--space-6)' }}>
            {error}
          </div>
        )}

        {/* Assignments */}
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>
          Assignments & Coursework
        </h2>

        {assignments.length === 0 && !loading && (
          <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-text-muted)', background: 'var(--color-bg-surface)', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
            No assignments found for this course.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {assignments.map(assignment => (
            <AssignmentRow key={assignment.id} assignment={assignment} onChat={() => handleChatAbout(assignment)} />
          ))}
        </div>
      </div>
    </div>
  )
}

function AssignmentRow({ assignment, onChat }) {
  const isOverdue = assignment.dueDate && new Date(assignment.dueDate) < new Date()
  const dueLabel = assignment.dueDate
    ? new Date(assignment.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--space-4)',
      padding: 'var(--space-5)',
      background: 'var(--color-bg-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      transition: 'border-color 0.2s',
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 500, fontSize: '0.95rem', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {assignment.title}
        </p>
        {assignment.description && (
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {assignment.description}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexShrink: 0 }}>
        {dueLabel && (
          <span style={{
            fontSize: '0.75rem',
            padding: '3px 10px',
            borderRadius: 20,
            background: isOverdue ? 'rgba(248,113,113,0.1)' : 'var(--color-bg-elevated)',
            color: isOverdue ? 'var(--color-error)' : 'var(--color-text-muted)',
            border: `1px solid ${isOverdue ? 'rgba(248,113,113,0.3)' : 'var(--color-border)'}`,
          }}>
            {isOverdue ? '⚠ ' : ''}Due {dueLabel}
          </span>
        )}
        <button
          className="btn-secondary"
          style={{ height: 34, padding: '0 14px', fontSize: '0.8rem' }}
          onClick={onChat}
        >
          Ask Claude
        </button>
      </div>
    </div>
  )
}
