
import express from 'express'
import auth from '../middleware/auth.js'

import {
    getStories,
    createStory,
    markStoryHelpful
} from '../controllers/storyController.js'

const router = express.Router()

// All story routes require login
router.use(auth)

// Get stories with optional company filter
router.get('/', getStories)

// Share a new interview story
router.post('/', createStory)

// Mark a story as helpful
router.post('/:id/helpful', markStoryHelpful)

export default router
