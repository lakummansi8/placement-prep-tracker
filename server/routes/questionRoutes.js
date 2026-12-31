
import express from 'express'

import {
    getQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    bulkDeleteQuestions,
    getDueQuestions,
    reviseQuestion,
    getTopicStats,
    getStreak,
    getRevisitQuestions,
    updateQuestionRevisit,
    getStickyNote,
    saveStickyNote
} from '../controllers/questionController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Questions
router.get('/questions', auth, getQuestions)
router.post('/questions', auth, addQuestion)

// Bulk delete - keep this fixed route above /:id routes
router.post('/questions/bulk-delete', auth, bulkDeleteQuestions)

// Due questions and revision
router.get('/questions/due', auth, getDueQuestions)
router.put('/questions/:id/revise', auth, reviseQuestion)

// Topic statistics and streak
router.get('/stats/topics', auth, getTopicStats)
router.get('/questions/streak', auth, getStreak)

// Weak question revisit
router.get('/questions/revisit', auth, getRevisitQuestions)
router.put('/questions/:id/revisit', auth, updateQuestionRevisit)

// Sticky Notes
router.get('/questions/:id/sticky', auth, getStickyNote)
router.put('/questions/:id/sticky', auth, saveStickyNote)

// Update and delete individual questions
router.put('/questions/:id', auth, updateQuestion)
router.delete('/questions/:id', auth, deleteQuestion)

export default router
