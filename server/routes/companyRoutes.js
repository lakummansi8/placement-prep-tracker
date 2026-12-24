
import express from 'express'

import {
    getCompanies,
    createCompany,
    updateCompany,
    deleteCompany,
    getCompanyReadiness
} from '../controllers/companyController.js'

import {
    getInterviewQuestions,
    createInterviewQuestion
} from '../controllers/interviewQuestionController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Protect all company routes
router.use(auth)

// Get all companies
router.get('/', getCompanies)

// Create a company
router.post('/', createCompany)

// Get company readiness
router.get('/:id/readiness', getCompanyReadiness)

// Get interview questions for a company
router.get('/:id/questions', getInterviewQuestions)

// Add an interview question for a company
router.post('/:id/questions', createInterviewQuestion)

// Update a company
router.put('/:id', updateCompany)

// Delete a company
router.delete('/:id', deleteCompany)

export default router
