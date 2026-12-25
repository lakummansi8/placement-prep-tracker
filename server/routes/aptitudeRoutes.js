import express from 'express'

import auth from '../middleware/auth.js'

import {
    getAptitudeQuestions,
    addAptitudeQuestion,
    submitAptitudeAttempt
} from '../controllers/aptitudeController.js'

const router = express.Router()

// All aptitude routes require login
router.use(auth)

// Get logged-in user's aptitude questions
router.get('/', getAptitudeQuestions)

// Add a new aptitude question
router.post('/', addAptitudeQuestion)

// Submit a completed aptitude test
router.post('/attempt', submitAptitudeAttempt)

export default router