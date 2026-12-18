
import express from 'express'

import {
    getCompanies,
    createCompany,
    updateCompany,
    deleteCompany
} from '../controllers/companyController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Protect all company routes
router.use(auth)

// Get all companies
router.get('/', getCompanies)

// Create a company
router.post('/', createCompany)

// Update a company
router.put('/:id', updateCompany)

// Delete a company
router.delete('/:id', deleteCompany)

export default router
