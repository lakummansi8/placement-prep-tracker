import express from 'express'
import auth from '../middleware/auth.js'

import {
    getStarStories,
    addStarStory,
    updateStarStory,
    deleteStarStory
} from '../controllers/starStoryController.js'

const router = express.Router()

// Protect all STAR story routes using existing login middleware
router.use(auth)

// Fixed routes first
router.get('/', getStarStories)
router.post('/', addStarStory)

// Routes containing story ID
router.put('/:id', updateStarStory)
router.delete('/:id', deleteStarStory)

export default router