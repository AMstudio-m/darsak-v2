import React, { useState, useEffect } from 'react'
import { Link } from 'wouter'

export default function Dashboard({ user }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/api/classroom/courses')
      .then(r => r.ok ? r.json() : r.json().then(e => Promise.reject(e)))
      .then(data => { setCourses(data); setLoading(false) })
      .catch(e => { setError(e.error || 'Failed to load courses'); setLoading(false) })
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-base)', padding: 'var(--space-8) var(--space-6)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            Good to see you, <span className="text-gradient">{user.name?.split(' ')[0]}</span> 👋
          </h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Here are your Google Classroom courses. Click one to view assignments and chat with Claude about them.
          </p>
        </div>

        {/* Quick action */}
        <div style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid rgba(127, 119, 221, 0.3)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-5)',
          marginBottom: 'var(--space-8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
        }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>Ask Claude anything</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
              Upload a PDF and chat with AI about your study materials.
            </p>
          </div>
          <Link href="/chat">
            <button className="btn-primary" style={{ flexShrink: 0 }}>Open Chat →</button>
          </Link>
        </div>

        {/* Courses */}
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 'var(--space-5)' }}>
          Your Courses
        </h2>

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', color: 'var(--color-text-secondary)' }}>
            <div className="spinner" /> Loading courses from Google Classroom…
          </div>
        )}

        {error && (
          <div style={{
            padding: 'var(--space-5)',
            background: 'rgba(248, 113, 113, 0.1)',
            border: '1px solid rgba(248, 113, 113, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-error)',
          }}>
            {error}
          </div>
        )}

        {!loading && !error && courses.length === 0 && (
          <div style={{
            padding: 'var(--space-10)',
            textAlign: 'center',
            color: 'var(--color-text-muted)',
            background: 'var(--color-bg-surface)',
            border: '1px dashed var(--color-border)',
            borderRadius: 'var(--radius-lg)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 'var(--space-4)' }}>📚</div>
            <p>No courses found in your Google Classroom account.</p>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 'var(--space-5)',
        }}>
          {courses.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </div>
  )
}

function CourseCard({ course }) {
  const colors = [
    '#7F77DD', '#5E57C2', '#A09AE8', '#60A5FA', '#4ADE80', '#FBBF24',
  ]
  const color = colors[Math.abs(course.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % colors.length]

  return (
    <Link href={`/course/${course.id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {/* Color bar */}
        <div style={{
          height: 4,
          borderRadius: 2,
          background: color,
          marginBottom: 'var(--space-1)',
        }} />
        <h3 style={{ fontSize: '1rem', fontWeight: 600, lineHeight: 1.3 }}>{course.name}</h3>
        {course.section && (
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{course.section}</p>
        )}
        {course.teacherFolder && (
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            {course.teacherFolder}
          </p>
        )}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <span style={{
            padding: '3px 10px',
            background: course.courseState === 'ACTIVE' ? 'rgba(74, 222, 128, 0.1)' : 'var(--color-bg-elevated)',
            border: `1px solid ${course.courseState === 'ACTIVE' ? 'rgba(74, 222, 128, 0.3)' : 'var(--color-border)'}`,
            borderRadius: 20,
            fontSize: '0.75rem',
            color: course.courseState === 'ACTIVE' ? 'var(--color-success)' : 'var(--color-text-muted)',
          }}>
            {course.courseState === 'ACTIVE' ? 'Active' : course.courseState}
          </span>
        </div>
      </div>
    </Link>
  )
}
