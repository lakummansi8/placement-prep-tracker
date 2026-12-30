
import express from 'express'

import {
    getNextSpeakQuestion,
    saveSpeakPractice
} from '../controllers/speakPracticeController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Get the next question for speaking practice.
router.get('/speak-practices/next', auth, getNextSpeakQuestion)

// Save and evaluate speaking practice.
router.post('/speak-practices', auth, saveSpeakPractice)

export default router
