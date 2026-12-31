
import mongoose from 'mongoose'
import ColourTag from '../models/ColourTag.js'
import TagLink from '../models/TagLink.js'
import Question from '../models/Question.js'

// GET /api/tags
// Get only the logged-in user's tags.
export const getTags = async (req, res, next) => {
    try {
        const userId = req.user._id

        const tags = await ColourTag.find({ userId })
            .sort({ createdAt: -1 })
            .lean()

        const counts = await TagLink.aggregate([
            {
                $match: { userId }
            },
            {
                $group: {
                    _id: '$tagId',
                    questionCount: { $sum: 1 }
                }
            }
        ])

        const countMap = new Map(
            counts.map((item) => [
                String(item._id),
                item.questionCount
            ])
        )

        const result = tags.map((tag) => ({
            ...tag,
            questionCount: countMap.get(String(tag._id)) || 0
        }))

        res.status(200).json(result)

    } catch (error) {
        next(error)
    }
}


// POST /api/tags
// Create a new colour tag.
export const createTag = async (req, res, next) => {
    try {
        const userId = req.user._id
        const { name, colour } = req.body

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 40
        ) {
            return res.status(400).json({
                message: 'Tag name is required and must be 40 characters or fewer'
            })
        }

        if (
            typeof colour !== 'string' ||
            !/^#[0-9A-Fa-f]{6}$/.test(colour)
        ) {
            return res.status(400).json({
                message: 'Please provide a valid hex colour, such as #B8A0E8'
            })
        }

        const trimmedName = name.trim()

        const existingTag = await ColourTag.findOne({
            userId,
            name: trimmedName
        }).collation({
            locale: 'en',
            strength: 2
        })

        if (existingTag) {
            return res.status(409).json({
                message: 'You already have a tag with this name'
            })
        }

        const tag = await ColourTag.create({
            userId,
            name: trimmedName,
            colour: colour.toUpperCase()
        })

        res.status(201).json({
            message: 'Colour tag created successfully',
            tag
        })

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'You already have a tag with this name'
            })
        }

        next(error)
    }
}


// DELETE /api/tags/:id
// Delete a tag and its links, never the questions.
export const deleteTag = async (req, res, next) => {
    try {
        const userId = req.user._id
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid tag ID'
            })
        }

        const tag = await ColourTag.findOne({
            _id: id,
            userId
        })

        if (!tag) {
            return res.status(404).json({
                message: 'Tag not found'
            })
        }

        // Remove only the assignments belonging to this user and tag.
        await TagLink.deleteMany({
            userId,
            tagId: tag._id
        })

        // Delete the tag itself. Questions are not touched.
        await tag.deleteOne()

        res.status(200).json({
            message: 'Tag deleted successfully. Assigned questions were kept.'
        })

    } catch (error) {
        next(error)
    }
}


// PUT /api/questions/:id/tags
// Replace the tags assigned to one question.
export const updateQuestionTags = async (req, res, next) => {
    try {
        const userId = req.user._id
        const { id } = req.params
        const { tagIds } = req.body

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid question ID'
            })
        }

        if (
            !Array.isArray(tagIds) ||
            tagIds.length > 20 ||
            tagIds.some((tagId) => (
                typeof tagId !== 'string' ||
                !mongoose.isValidObjectId(tagId)
            ))
        ) {
            return res.status(400).json({
                message: 'tagIds must be an array of up to 20 valid tag IDs'
            })
        }

        // Check that the question belongs to the logged-in user.
        const question = await Question.findOne({
            _id: id,
            userId
        })

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            })
        }

        const uniqueTagIds = [...new Set(tagIds)]

        // Check that every selected tag belongs to this user.
        const ownedTags = await ColourTag.find({
            _id: { $in: uniqueTagIds },
            userId
        })

        if (ownedTags.length !== uniqueTagIds.length) {
            return res.status(403).json({
                message: 'One or more selected tags do not belong to your account'
            })
        }

        // Replace previous tag assignments for this question only.
        await TagLink.deleteMany({
            userId,
            recordId: question._id
        })

        if (uniqueTagIds.length > 0) {
            await TagLink.insertMany(
                uniqueTagIds.map((tagId) => ({
                    userId,
                    tagId,
                    recordId: question._id
                }))
            )
        }

        res.status(200).json({
            message: 'Question tags updated successfully',
            tags: ownedTags
        })

    } catch (error) {
        next(error)
    }
}
