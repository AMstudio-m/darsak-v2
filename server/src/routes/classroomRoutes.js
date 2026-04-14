import { Router } from 'express'
import { google } from 'googleapis'
import requireAuth from '../middleware/requireAuth.js'

const router = Router()

function getClassroomClient(user) {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  )
  auth.setCredentials({ access_token: user.accessToken })
  return google.classroom({ version: 'v1', auth })
}

// GET /api/classroom/courses — list all courses
router.get('/courses', requireAuth, async (req, res) => {
  try {
    const classroom = getClassroomClient(req.user)
    const response = await classroom.courses.list({ courseStates: ['ACTIVE'] })
    const courses = (response.data.courses || []).map(c => ({
      id: c.id,
      name: c.name,
      section: c.section,
      description: c.descriptionHeading,
      courseState: c.courseState,
      alternateLink: c.alternateLink,
    }))
    res.json(courses)
  } catch (err) {
    console.error('Classroom courses error:', err.message)
    res.status(500).json({ error: 'Failed to fetch courses from Google Classroom. Make sure the API is enabled in your Google Cloud project.' })
  }
})

// GET /api/classroom/courses/:id — single course
router.get('/courses/:id', requireAuth, async (req, res) => {
  try {
    const classroom = getClassroomClient(req.user)
    const response = await classroom.courses.get({ id: req.params.id })
    const c = response.data
    res.json({
      id: c.id,
      name: c.name,
      section: c.section,
      description: c.descriptionHeading,
      courseState: c.courseState,
      alternateLink: c.alternateLink,
    })
  } catch (err) {
    console.error('Classroom course error:', err.message)
    res.status(500).json({ error: 'Failed to fetch course' })
  }
})

// GET /api/classroom/courses/:id/assignments — list coursework
router.get('/courses/:id/assignments', requireAuth, async (req, res) => {
  try {
    const classroom = getClassroomClient(req.user)
    const [cwRes, annoRes] = await Promise.allSettled([
      classroom.courses.courseWork.list({
        courseId: req.params.id,
        orderBy: 'dueDate asc',
        pageSize: 50,
      }),
      classroom.courses.announcements.list({
        courseId: req.params.id,
        pageSize: 20,
      }),
    ])

    const courseWork = cwRes.status === 'fulfilled'
      ? (cwRes.value.data.courseWork || []).map(a => ({
          id: a.id,
          title: a.title,
          description: a.description,
          type: a.workType,
          dueDate: formatDueDate(a.dueDate, a.dueTime),
          maxPoints: a.maxPoints,
          alternateLink: a.alternateLink,
        }))
      : []

    res.json(courseWork)
  } catch (err) {
    console.error('Classroom assignments error:', err.message)
    res.status(500).json({ error: 'Failed to fetch assignments' })
  }
})

function formatDueDate(dueDate, dueTime) {
  if (!dueDate) return null
  const { year, month, day } = dueDate
  const { hours = 23, minutes = 59 } = dueTime || {}
  return new Date(Date.UTC(year, month - 1, day, hours, minutes)).toISOString()
}

export default router
