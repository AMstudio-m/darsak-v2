import React, { useState, useEffect, useRef } from 'react'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [context, setContext] = useState(null)
  const [uploading, setUploading] = useState(false)
  const bottomRef = useRef(null)
  const fileRef = useRef(null)

  // Load any context set from the Course page
  useEffect(() => {
    fetch('/api/chat/context')
      .then(r => r.ok ? r.json() : null)
      .then(c => { if (c?.label) setContext(c) })
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('pdf', file)
    try {
      const r = await fetch('/api/upload', { method: 'POST', body: form })
      if (!r.ok) throw new Error('Upload failed')
      const data = await r.json()
      setContext({ label: file.name, type: 'pdf', chars: data.chars })
      setMessages(prev => [...prev, {
        role: 'system-info',
        content: `📄 PDF loaded: **${file.name}** (${data.chars.toLocaleString()} characters). Ask me anything about it.`,
      }])
    } catch {
      alert('Failed to upload PDF. Make sure it is a valid PDF file.')
    }
    setUploading(false)
    e.target.value = ''
  }

  async function sendMessage(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return
    setInput('')

    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const history = messages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({ role: m.role, content: m.content }))

      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      })

      if (!r.ok) {
        const err = await r.json()
        throw new Error(err.error || 'Chat failed')
      }

      const data = await r.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'system-info', content: `Error: ${err.message}` }])
    }
    setLoading(false)
  }

  function clearContext() {
    fetch('/api/chat/context', { method: 'DELETE' })
    setContext(null)
    setMessages([])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)', background: 'var(--color-bg-base)' }}>

      {/* Context banner */}
      {context && (
        <div style={{
          padding: 'var(--space-3) var(--space-6)',
          background: 'rgba(127, 119, 221, 0.08)',
          borderBottom: '1px solid rgba(127, 119, 221, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.875rem',
        }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>
            <span style={{ color: 'var(--color-primary-light)', fontWeight: 500 }}>Context: </span>
            {context.label}
            {context.chars && ` · ${context.chars.toLocaleString()} chars`}
          </span>
          <button className="btn-ghost" style={{ height: 28, padding: '0 10px', fontSize: '0.75rem' }} onClick={clearContext}>
            Clear
          </button>
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>

        {messages.length === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 'var(--space-4)' }}>
            <div style={{ fontSize: 48 }}>🤖</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>How can I help you study?</h2>
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: 400 }}>
              Upload a PDF, ask about your coursework, or just start a conversation.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', justifyContent: 'center' }}>
              {[
                'Summarize my course material',
                'Create a study plan for me',
                'What are the key concepts?',
                'Help me with this assignment',
              ].map(s => (
                <button
                  key={s}
                  className="btn-secondary"
                  style={{ height: 36, padding: '0 14px', fontSize: '0.8rem' }}
                  onClick={() => setInput(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={i} msg={msg} />
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
            <div style={{ width: 32, height: 32, background: 'var(--gradient-brand)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🤖</div>
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--color-bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <span style={{ display: 'flex', gap: 4 }}>
                <TypingDot delay="0s" /><TypingDot delay="0.2s" /><TypingDot delay="0.4s" />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div style={{
        padding: 'var(--space-4) var(--space-6)',
        borderTop: '1px solid var(--color-border)',
        background: 'var(--color-bg-surface)',
      }}>
        <form onSubmit={sendMessage} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-end' }}>

          {/* Upload PDF */}
          <input type="file" accept=".pdf" ref={fileRef} onChange={handleUpload} style={{ display: 'none' }} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            style={{
              width: 44, height: 44, flexShrink: 0,
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              cursor: uploading ? 'wait' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, transition: 'border-color 0.2s',
              color: 'var(--color-text-secondary)',
            }}
            title="Upload PDF"
          >
            {uploading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : '📎'}
          </button>

          {/* Text input */}
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(e) } }}
            placeholder="Ask Claude about your courses… (Enter to send, Shift+Enter for new line)"
            rows={1}
            style={{
              flex: 1,
              minHeight: 44,
              maxHeight: 120,
              padding: '10px 16px',
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text-primary)',
              fontSize: '0.95rem',
              fontFamily: 'var(--font-sans)',
              resize: 'none',
              outline: 'none',
              lineHeight: 1.5,
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--color-primary)'}
            onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
          />

          <button
            type="submit"
            className="btn-primary"
            disabled={!input.trim() || loading}
            style={{ height: 44, padding: '0 20px', flexShrink: 0 }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  )
}

function MessageBubble({ msg }) {
  if (msg.role === 'system-info') {
    return (
      <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)', padding: '4px 0' }}>
        {msg.content}
      </div>
    )
  }

  const isUser = msg.role === 'user'
  return (
    <div style={{
      display: 'flex',
      gap: 'var(--space-3)',
      alignItems: 'flex-start',
      flexDirection: isUser ? 'row-reverse' : 'row',
    }}>
      <div style={{
        width: 32, height: 32, flexShrink: 0,
        background: isUser ? 'var(--color-bg-elevated)' : 'var(--gradient-brand)',
        borderRadius: 8,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14,
        border: isUser ? '1px solid var(--color-border)' : 'none',
      }}>
        {isUser ? '👤' : '🤖'}
      </div>
      <div style={{
        maxWidth: '72%',
        padding: 'var(--space-3) var(--space-4)',
        background: isUser ? 'rgba(127, 119, 221, 0.12)' : 'var(--color-bg-surface)',
        border: `1px solid ${isUser ? 'rgba(127, 119, 221, 0.25)' : 'var(--color-border)'}`,
        borderRadius: 'var(--radius-md)',
        fontSize: '0.9rem',
        lineHeight: 1.65,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}>
        {msg.content}
      </div>
    </div>
  )
}

function TypingDot({ delay }) {
  return (
    <span style={{
      width: 6, height: 6,
      background: 'var(--color-text-muted)',
      borderRadius: '50%',
      display: 'inline-block',
      animation: 'bounce 1.2s ease infinite',
      animationDelay: delay,
    }} />
  )
}
