import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'
import requireAuth from '../middleware/requireAuth.js'

const router = Router()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// GET /api/chat/context — return current context label for the frontend
router.get('/chat/context', requireAuth, (req, res) => {
  const ctx = req.session.pdfContext || req.session.assignmentContext
  if (!ctx) return res.json(null)
  res.json({ label: ctx.label, chars: ctx.chars || null, type: ctx.type || 'pdf' })
})

// POST /api/chat/context — set assignment context (from Course page)
router.post('/chat/context', requireAuth, (req, res) => {
  const { type, text, label } = req.body
  if (!text || !label) return res.status(400).json({ error: 'text and label required' })
  req.session.assignmentContext = { type, text: text.slice(0, 10_000), label }
  res.json({ ok: true })
})

// DELETE /api/chat/context — clear all context
router.delete('/chat/context', requireAuth, (req, res) => {
  delete req.session.pdfContext
  delete req.session.assignmentContext
  res.json({ ok: true })
})

// POST /api/chat — send message to Claude
router.post('/chat', requireAuth, async (req, res) => {
  const { message, history = [] } = req.body
  if (!message?.trim()) return res.status(400).json({ error: 'message is required' })

  // Build system prompt
  const contextParts = []

  if (req.session.pdfContext) {
    contextParts.push(
      `The user has uploaded a PDF document. Use it to answer their questions.\n\n` +
      `=== PDF: ${req.session.pdfContext.label} ===\n${req.session.pdfContext.text}\n=== END PDF ===`
    )
  }

  if (req.session.assignmentContext) {
    contextParts.push(
      `The user is asking about the following assignment/course context:\n${req.session.assignmentContext.text}`
    )
  }

  const systemPrompt = [
    `You are Darsak AI, a helpful and encouraging study assistant. ` +
    `You help students understand their coursework, assignments, and study materials. ` +
    `Be clear, concise, and educational. Use bullet points and structure when it helps clarity.`,
    ...contextParts,
  ].join('\n\n')

  // Build message history (keep last 20 turns to stay within token limits)
  const messages = [
    ...history.slice(-20).map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: message.trim() },
  ]

  try {
    const response = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      system: systemPrompt,
      messages,
    })

    const reply = response.content[0]?.text || '(No response)'
    res.json({ reply })
  } catch (err) {
    console.error('Anthropic error:', err.message)
    res.status(500).json({ error: 'Failed to get AI response. Check your ANTHROPIC_API_KEY.' })
  }
})

export default router
