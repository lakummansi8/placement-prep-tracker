
import express from 'express'

import auth from '../middleware/auth.js'

import {
    createGroup,
    joinGroup,
    getLeaderboard,
    getMyGroups,
    leaveGroup
} from '../controllers/groupController.js'

const router = express.Router()

router.use(auth)

// Create a new group
router.post('/', createGroup)

// Join an existing group
router.post('/join', joinGroup)

// Get all groups of logged-in user
router.get('/', getMyGroups)

// Leave a group
router.delete('/:id/leave', leaveGroup)

// Get group leaderboard
router.get('/:id/leaderboard', getLeaderboard)

export default router
