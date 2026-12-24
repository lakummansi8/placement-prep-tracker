import express from 'express'

import {
    createMockSession,
    getMockSession
} from '../controllers/mockSessionController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Protect all mock session routes
router.use(auth)

// Create mock interview session
router.post('/', createMockSession)

// Get mock interview session report
router.get('/:id', getMockSession)

export default router