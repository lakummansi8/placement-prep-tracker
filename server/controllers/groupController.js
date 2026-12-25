
import crypto from 'crypto'
import mongoose from 'mongoose'

import PrepGroup from '../models/PrepGroup.js'
import Question from '../models/Question.js'

// Generate a unique group code
const generateGroupCode = async () => {
    let code
    let existingGroup

    do {
        code = crypto.randomBytes(3).toString('hex').toUpperCase()
        existingGroup = await PrepGroup.findOne({ code })
    } while (existingGroup)

    return code
}

// Get current week boundaries in IST
const getWeekRange = () => {
    const IST_OFFSET = 5.5 * 60 * 60 * 1000

    const nowIST = new Date(Date.now() + IST_OFFSET)

    const day = nowIST.getUTCDay()
    const daysSinceMonday = (day + 6) % 7

    const mondayIST = new Date(
        Date.UTC(
            nowIST.getUTCFullYear(),
            nowIST.getUTCMonth(),
            nowIST.getUTCDate() - daysSinceMonday
        )
    )

    const weekStart = new Date(mondayIST.getTime() - IST_OFFSET)

    const weekEnd = new Date(
        weekStart.getTime() + 7 * 24 * 60 * 60 * 1000
    )

    return { weekStart, weekEnd }
}

// Create Group
export const createGroup = async (req, res, next) => {
    try {
        const { name, weeklyGoal } = req.body

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Group name is required'
            })
        }

        if (name.trim().length < 3 || name.trim().length > 50) {
            return res.status(400).json({
                message: 'Group name must be between 3 and 50 characters'
            })
        }

        if (
            !Number.isInteger(weeklyGoal) ||
            weeklyGoal < 1
        ) {
            return res.status(400).json({
                message: 'Weekly goal must be a positive whole number'
            })
        }

        const code = await generateGroupCode()

        const group = await PrepGroup.create({
            name: name.trim(),
            code,
            members: [req.user._id],
            weeklyGoal
        })

        res.status(201).json({
            message: 'Group created successfully',
            group
        })

    } catch (error) {
        next(error)
    }
}

// Join Group
export const joinGroup = async (req, res, next) => {
    try {
        const { code } = req.body

        if (!code || typeof code !== 'string' || !code.trim()) {
            return res.status(400).json({
                message: 'Group code is required'
            })
        }

        const group = await PrepGroup.findOne({
            code: code.trim().toUpperCase()
        })

        if (!group) {
            return res.status(404).json({
                message: 'Invalid group code'
            })
        }

        const alreadyMember = group.members.some(
            member => member.toString() === req.user._id.toString()
        )

        if (alreadyMember) {
            return res.status(400).json({
                message: 'You are already a member of this group'
            })
        }

        group.members.push(req.user._id)

        await group.save()

        res.status(200).json({
            message: 'Joined group successfully',
            group
        })

    } catch (error) {
        next(error)
    }
}

// Get Group Leaderboard
export const getLeaderboard = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid group ID'
            })
        }

        const group = await PrepGroup.findById(id)
            .populate('members', 'name')

        if (!group) {
            return res.status(404).json({
                message: 'Group not found'
            })
        }

        const isMember = group.members.some(
            member => member._id.toString() === req.user._id.toString()
        )

        if (!isMember) {
            return res.status(403).json({
                message: 'You are not a member of this group'
            })
        }

        const memberIds = group.members.map(member => member._id)

        const { weekStart, weekEnd } = getWeekRange()

        const questionCounts = await Question.aggregate([
            {
                $match: {
                    userId: { $in: memberIds },
                    solvedOn: {
                        $gte: weekStart,
                        $lt: weekEnd
                    }
                }
            },
            {
                $group: {
                    _id: '$userId',
                    solvedCount: { $sum: 1 }
                }
            }
        ])

        const countMap = new Map(
            questionCounts.map(item => [
                item._id.toString(),
                item.solvedCount
            ])
        )

        const leaderboard = group.members.map(member => ({
            userId: member._id,
            name: member.name,
            solvedCount: countMap.get(member._id.toString()) || 0,
            weeklyGoal: group.weeklyGoal
        }))

        leaderboard.sort((a, b) => {
            if (b.solvedCount !== a.solvedCount) {
                return b.solvedCount - a.solvedCount
            }

            return a.name.localeCompare(b.name)
        })

        const rankedLeaderboard = leaderboard.map((member, index) => ({
            rank: index + 1,
            ...member
        }))

        res.status(200).json({
            group: {
                id: group._id,
                name: group.name,
                weeklyGoal: group.weeklyGoal
            },
            weekStart,
            weekEnd,
            leaderboard: rankedLeaderboard
        })

    } catch (error) {
        next(error)
    }
}

// Get all groups of logged-in user
export const getMyGroups = async (req, res, next) => {
    try {
        const groups = await PrepGroup.find({
            members: req.user._id
        })
            .select('name code weeklyGoal members createdAt')
            .sort({ createdAt: -1 })

        res.status(200).json({
            groups
        })

    } catch (error) {
        next(error)
    }
}

// Leave Group
export const leaveGroup = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid group ID'
            })
        }

        const group = await PrepGroup.findById(id)

        if (!group) {
            return res.status(404).json({
                message: 'Group not found'
            })
        }

        const isMember = group.members.some(
            member => member.toString() === req.user._id.toString()
        )

        if (!isMember) {
            return res.status(403).json({
                message: 'You are not a member of this group'
            })
        }

        group.members = group.members.filter(
            member => member.toString() !== req.user._id.toString()
        )

        await group.save()

        res.status(200).json({
            message: 'You left the group successfully'
        })

    } catch (error) {
        next(error)
    }
}
