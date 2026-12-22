
import express from 'express'

import {
    getQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    getDueQuestions,
    reviseQuestion,
    getTopicStats,
    getStreak
} from '../controllers/questionController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

router.get('/questions', auth, getQuestions)
router.post('/questions', auth, addQuestion)
router.put('/questions/:id', auth, updateQuestion)
router.delete('/questions/:id', auth, deleteQuestion)

router.get('/questions/due', auth, getDueQuestions)
router.put('/questions/:id/revise', auth, reviseQuestion)

router.get('/stats/topics', auth, getTopicStats)

router.get('/questions/streak', auth, getStreak)

export default router
