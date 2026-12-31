
import express from 'express'
import rateLimit from 'express-rate-limit'
import {
    register,
    login,
    getMe,
    updateTourDone
} from '../controllers/authController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

// Limit authentication requests
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        message: 'Too many requests. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
})

router.use(authLimiter)

// Register
router.post('/register', register)

// Login
router.post('/login', login)

// Mark welcome tour as completed
router.put('/tour-done', auth, updateTourDone)

// Get Logged-in User
router.get('/me', auth, getMe)

export default router
