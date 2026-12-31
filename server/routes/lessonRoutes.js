
import express from 'express'

import {
    getLessons,
    createLesson,
    updateLesson
} from '../controllers/lessonController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Protect all lesson routes
router.use(auth)

// Get all lesson cards
router.get('/', getLessons)

// Create a lesson card
router.post('/', createLesson)

// Update a lesson card
router.put('/:id', updateLesson)

export default router
