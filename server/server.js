
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import connectDB from './config/db.js'

import authRoutes from './routes/authRoutes.js'
import companyRoutes from './routes/companyRoutes.js'
import questionRoutes from './routes/questionRoutes.js'
import importRoutes from './routes/importRoutes.js'
import mockSessionRoutes from './routes/mockSessionRoutes.js'
import resumeRoutes from './routes/resumeRoutes.js'
import groupRoutes from './routes/groupRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import activityRoutes from './routes/activityRoutes.js'
import aptitudeRoutes from './routes/aptitudeRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import skillTreeRoutes from './routes/skillTreeRoutes.js'
import storyRoutes from './routes/storyRoutes.js'
import speakPracticeRoutes from './routes/speakPracticeRoutes.js'
import starStoryRoutes from './routes/starStoryRoutes.js'
import tagRoutes from './routes/tagRoutes.js'
import lessonRoutes from './routes/lessonRoutes.js'
import draftRoutes from './routes/draftRoutes.js'

import errorHandler from './middleware/errorHandler.js'

dotenv.config()

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
    res.send('Placement Prep Tracker API is Running')
})

app.use('/api/auth', authRoutes)
app.use('/api/companies', companyRoutes)
app.use('/api', questionRoutes)
app.use('/api/import', importRoutes)
app.use('/api/mock-sessions', mockSessionRoutes)
app.use('/api/resumes', resumeRoutes)
app.use('/api/groups', groupRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/activity', activityRoutes)
app.use('/api/aptitude', aptitudeRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/skill-tree', skillTreeRoutes)
app.use('/api/stories', storyRoutes)
app.use('/api/lessons', lessonRoutes)
app.use('/api/drafts', draftRoutes)

// Speak Aloud
app.use('/api', speakPracticeRoutes)

// My Best Stories (STAR)
app.use('/api/star-stories', starStoryRoutes)

// Colour Tags
app.use('/api', tagRoutes)

app.use(errorHandler)

connectDB()

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
