import { Router } from 'express'
import multer from 'multer'
import { createRequire } from 'module'
import requireAuth from '../middleware/requireAuth.js'

// pdf-parse is a CJS module — use createRequire for clean ESM import
const require = createRequire(import.meta.url)
const pdfParse = require('pdf-parse')

const router = Router()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true)
    else cb(new Error('Only PDF files are accepted'))
  },
})

// POST /api/upload — parse PDF and store text in session
router.post('/upload', requireAuth, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No PDF file provided' })

    const data = await pdfParse(req.file.buffer)
    const text = data.text.trim()

    if (!text) return res.status(422).json({ error: 'Could not extract text from this PDF (it may be scanned/image-based)' })

    // Truncate to ~120k chars to stay within token limits
    const truncated = text.slice(0, 120_000)

    req.session.pdfContext = {
      label: req.file.originalname,
      text: truncated,
      chars: truncated.length,
      uploadedAt: new Date().toISOString(),
    }

    res.json({ ok: true, chars: truncated.length, filename: req.file.originalname })
  } catch (err) {
    console.error('PDF upload error:', err.message)
    res.status(500).json({ error: err.message || 'Failed to process PDF' })
  }
})

export default router
