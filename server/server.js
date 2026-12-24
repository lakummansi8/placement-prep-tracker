import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'

import authRoutes from './routes/authRoutes.js'
import companyRoutes from './routes/companyRoutes.js'
import questionRoutes from './routes/questionRoutes.js'
import importRoutes from './routes/importRoutes.js'
import mockSessionRoutes from './routes/mockSessionRoutes.js'
import resumeRoutes from './routes/resumeRoutes.js'
import groupRoutes from './routes/groupRoutes.js'

import errorHandler from './middleware/errorHandler.js'

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Test Route
app.get('/', (req, res) => {
    res.send('Placement Prep Tracker API is Running')
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/companies', companyRoutes)
app.use('/api', questionRoutes)
app.use('/api/import', importRoutes)
app.use('/api/mock-sessions', mockSessionRoutes)
app.use('/api/resumes', resumeRoutes)
app.use('/api/groups', groupRoutes)

// Error Handler
app.use(errorHandler)

// Database Connection
connectDB()

// Server Port
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})