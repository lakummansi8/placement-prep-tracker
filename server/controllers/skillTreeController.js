
import mongoose from 'mongoose'
import SkillNode from '../models/SkillNode.js'
import Question from '../models/Question.js'

// Get the logged-in user's skill tree
export const getSkillTree = async (req, res, next) => {
    try {
        const userId = req.user.id

        // Only retrieve topics belonging to this user.
        const nodes = await SkillNode.find({ userId }).sort({ topic: 1 })

        // Count this user's saved questions topic-wise.
        const questions = await Question.find(
            { userId },
            { topic: 1, _id: 0 }
        ).lean()

        const topicCounts = {}

        questions.forEach(question => {
            if (typeof question.topic !== 'string') return

            const topic = question.topic.trim().toLowerCase()

            topicCounts[topic] = (topicCounts[topic] || 0) + 1
        })

        const skillTree = nodes.map(node => {
            const solvedCount =
                topicCounts[node.topic.toLowerCase()] || 0

            // A topic unlocks when all its prerequisites
            // reach their required question counts.
            const unlocked = node.needs.every(requiredTopic => {
                const requiredNode = nodes.find(
                    item =>
                        item.topic.toLowerCase() ===
                        requiredTopic.toLowerCase()
                )

                if (!requiredNode) return false

                const requiredCount =
                    topicCounts[requiredTopic.toLowerCase()] || 0

                return requiredCount >= requiredNode.targetCount
            })

            return {
                _id: node._id,
                topic: node.topic,
                needs: node.needs,
                targetCount: node.targetCount,
                solvedCount,
                unlocked,
                completed: solvedCount >= node.targetCount,
                progress: Math.min(
                    100,
                    Math.round(
                        (solvedCount / node.targetCount) * 100
                    )
                )
            }
        })

        res.status(200).json({ skillTree })
    } catch (error) {
        next(error)
    }
}


// Create or update a skill tree topic
export const updateSkillNode = async (req, res, next) => {
    try {
        const userId = req.user.id
        const originalTopic = req.params.topic?.trim()
        const { topic, needs, targetCount } = req.body

        const cleanTopic =
            typeof topic === 'string' ? topic.trim() : ''

        // Validate topic names.
        if (
            !originalTopic ||
            originalTopic.length > 100 ||
            !cleanTopic ||
            cleanTopic.length > 100
        ) {
            return res.status(400).json({
                message: 'Topic must contain 1 to 100 characters'
            })
        }

        // Validate prerequisites.
        if (!Array.isArray(needs) || needs.length > 20) {
            return res.status(400).json({
                message: 'Needs must be an array with at most 20 topics'
            })
        }

        // Validate target question count.
        if (
            !Number.isInteger(targetCount) ||
            targetCount < 1 ||
            targetCount > 1000
        ) {
            return res.status(400).json({
                message: 'Target count must be a whole number between 1 and 1000'
            })
        }

        // Clean and validate prerequisite names.
        const cleanNeeds = []

        for (const item of needs) {
            if (
                typeof item !== 'string' ||
                !item.trim() ||
                item.trim().length > 100
            ) {
                return res.status(400).json({
                    message: 'Each prerequisite must be valid topic text'
                })
            }

            const requiredTopic = item.trim()

            if (
                requiredTopic.toLowerCase() ===
                cleanTopic.toLowerCase()
            ) {
                return res.status(400).json({
                    message: 'A topic cannot depend on itself'
                })
            }

            if (
                cleanNeeds.some(
                    existing =>
                        existing.toLowerCase() ===
                        requiredTopic.toLowerCase()
                )
            ) {
                return res.status(400).json({
                    message: 'Duplicate prerequisite topics are not allowed'
                })
            }

            cleanNeeds.push(requiredTopic)
        }

        // Find the original topic belonging to this user.
        // This prevents users from editing another user's record.
        const escapedOriginal = originalTopic.replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        )

        const node = await SkillNode.findOne({
            userId,
            topic: {
                $regex: `^${escapedOriginal}$`,
                $options: 'i'
            }
        })

        // Prevent duplicate topic names for the same user.
        const escapedNewTopic = cleanTopic.replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        )

        const duplicateTopic = await SkillNode.findOne({
            userId,
            topic: {
                $regex: `^${escapedNewTopic}$`,
                $options: 'i'
            },
            ...(node ? { _id: { $ne: node._id } } : {})
        })

        if (duplicateTopic) {
            return res.status(400).json({
                message: 'A topic with this name already exists'
            })
        }

        // Check that all prerequisite topics belong to this user.
        const existingTopics = await SkillNode.find({ userId })

        const availableTopics = existingTopics
            .filter(item => !node || !item._id.equals(node._id))
            .map(item => item.topic.toLowerCase())

        const missingTopics = cleanNeeds.filter(
            requiredTopic =>
                !availableTopics.includes(requiredTopic.toLowerCase())
        )

        if (missingTopics.length > 0) {
            return res.status(400).json({
                message: 'Create prerequisite topics first',
                missingTopics
            })
        }

        let savedNode

        if (node) {
            // Update the existing topic.
            const oldTopic = node.topic

            node.topic = cleanTopic
            node.needs = cleanNeeds
            node.targetCount = targetCount

            await node.save()

            // Update prerequisite references if the topic was renamed.
            if (oldTopic.toLowerCase() !== cleanTopic.toLowerCase()) {
                const dependentNodes = await SkillNode.find({
                    userId,
                    _id: { $ne: node._id }
                })

                for (const dependent of dependentNodes) {
                    dependent.needs = dependent.needs.map(
                        requiredTopic =>
                            requiredTopic.toLowerCase() ===
                            oldTopic.toLowerCase()
                                ? cleanTopic
                                : requiredTopic
                    )

                    await dependent.save()
                }
            }

            savedNode = node
        } else {
            // Create a new topic.
            savedNode = await SkillNode.create({
                userId,
                topic: cleanTopic,
                needs: cleanNeeds,
                targetCount
            })
        }

        res.status(200).json({
            message: 'Skill tree topic saved successfully',
            node: savedNode
        })
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            return res.status(400).json({
                message: error.message
            })
        }

        if (error.code === 11000) {
            return res.status(400).json({
                message: 'A topic with this name already exists'
            })
        }

        next(error)
    }
}
