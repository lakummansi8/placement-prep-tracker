
import express from 'express'

import {
    getQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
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

router.get('/questions', auth, getQuestions)
router.post('/questions', auth, addQuestion)

router.get('/questions/due', auth, getDueQuestions)
router.get('/questions/streak', auth, getStreak)
router.get('/questions/revisit', auth, getRevisitQuestions)

router.get('/stats/topics', auth, getTopicStats)

router.get('/questions/:id/sticky', auth, getStickyNote)
router.put('/questions/:id/sticky', auth, saveStickyNote)

router.put('/questions/:id/revise', auth, reviseQuestion)
router.put('/questions/:id/revisit', auth, updateQuestionRevisit)

router.put('/questions/:id', auth, updateQuestion)
router.delete('/questions/:id', auth, deleteQuestion)

export default router
