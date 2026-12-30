
import express from 'express'

import {
    getSkillTree,
    updateSkillNode
} from '../controllers/skillTreeController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// GET /api/skill-tree
router.get('/', auth, getSkillTree)

// PUT /api/skill-tree/:topic
router.put('/:topic', auth, updateSkillNode)

export default router
