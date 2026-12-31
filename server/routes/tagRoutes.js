
import express from 'express'

import {
    getTags,
    createTag,
    deleteTag,
    updateQuestionTags
} from '../controllers/tagController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

router.get('/tags', auth, getTags)
router.post('/tags', auth, createTag)
router.put('/questions/:id/tags', auth, updateQuestionTags)
router.delete('/tags/:id', auth, deleteTag)

export default router
