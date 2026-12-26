
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import auth from '../middleware/auth.js'

import {
    generateFirstQuestion,
    generateMockInterview,
    saveMockInterview,
    getSavedMockInterview,
    generateQuestionHint,
    generateCompanyPlan,
    saveCompanyPlan,
    getSavedCompanyPlan
} from '../controllers/aiController.js'

const router = express.Router()

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'AI limit reached, please try later'
    }
})

router.use(auth)
router.use(aiLimiter)

router.post('/mock-interview/first-question', generateFirstQuestion)
router.post('/mock-interview', generateMockInterview)
router.post('/mock-interview/save', saveMockInterview)
router.get('/mock-interview/saved', getSavedMockInterview)

router.post('/question-hint', generateQuestionHint)

// COMPANY PREPARATION PLAN
router.post('/company-plan', generateCompanyPlan)
router.post('/company-plan/save', saveCompanyPlan)
router.get('/company-plan/saved', getSavedCompanyPlan)

export default router
