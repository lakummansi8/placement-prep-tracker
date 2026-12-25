import express from 'express'

import {
    getApplications,
    createApplication,
    updateApplication
} from '../controllers/applicationController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Protect all application routes
router.use(auth)

// Get all applications
router.get('/', getApplications)

// Create an application
router.post('/', createApplication)

// Update an application
router.put('/', updateApplication)

export default router