import express from 'express'

import auth from '../middleware/auth.js'

import {
    getDraft,
    saveDraft,
    deleteDraft
} from '../controllers/draftController.js'

const router = express.Router()

// Protect all draft routes
router.use(auth)

// Get a saved draft
router.get('/:formName', getDraft)

// Create or update a draft
router.put('/:formName', saveDraft)

// Delete a saved draft
router.delete('/:formName', deleteDraft)

export default router