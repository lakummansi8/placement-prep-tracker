
import express from 'express'
import { register, login, getMe } from '../controllers/authController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.get('/test', (req, res) => {
    res.json({ message: 'Auth route is working!' })
})
// Register
router.post('/register', register)

// Login
router.post('/login', login)

// Get Logged-in User
router.get('/me', auth, getMe)

export default router
