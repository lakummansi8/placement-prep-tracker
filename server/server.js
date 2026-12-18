
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import companyRoutes from './routes/companyRoutes.js'
import errorHandler from './middleware/errorHandler.js'

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/companies', companyRoutes)
app.use(errorHandler)

// Database Connection
connectDB()

// Test Route
app.get('/', (req, res) => {
    res.send('Placement Prep Tracker API is Running')
})

// API Routes
// app.use('/api/auth', authRoutes)
// app.use('/api/questions', questionRoutes)
// app.use('/api/companies', companyRoutes)

// Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack)

    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error'
    })
})

// Server Port
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
