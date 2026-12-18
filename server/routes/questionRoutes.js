
import express from 'express'

import {
    getQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    getDueQuestions,
    reviseQuestion,
    getTopicStats
} from '../controllers/questionController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Get all questions
router.get('/questions', auth, getQuestions)

// Add question
router.post('/questions', auth, addQuestion)

// Update question
router.put('/questions/:id', auth, updateQuestion)

// Delete question
router.delete('/questions/:id', auth, deleteQuestion)

// Get questions due for revision
router.get('/questions/due', auth, getDueQuestions)

// Revise question
router.put('/questions/:id/revise', auth, reviseQuestion)

// Get topic-wise statistics
router.get('/stats/topics', auth, getTopicStats)

export default router
