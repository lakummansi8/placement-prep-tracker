import mongoose from 'mongoose'
import StarStory from '../models/StarStory.js'

// Allowed STAR fields and their maximum lengths
const fieldLimits = {
    title: 150,
    situation: 5000,
    task: 5000,
    action: 5000,
    result: 5000
}

// Validate story text fields
const validateStoryFields = (data, isUpdate = false) => {

    const requiredFields = [
        'title',
        'situation',
        'task',
        'action',
        'result'
    ]

    for (const field of requiredFields) {

        if (!isUpdate && data[field] === undefined) {
            return `${field} is required`
        }

        if (data[field] !== undefined) {

            if (
                typeof data[field] !== 'string' ||
                !data[field].trim()
            ) {
                return `${field} must be valid non-empty text`
            }

            if (data[field].trim().length > fieldLimits[field]) {
                return `${field} cannot exceed ${fieldLimits[field]} characters`
            }
        }
    }

    if (data.questions !== undefined) {

        if (!Array.isArray(data.questions)) {
            return 'Questions must be an array'
        }

        for (const question of data.questions) {

            if (
                typeof question !== 'string' ||
                !question.trim()
            ) {
                return 'Every HR question must be valid non-empty text'
            }

            if (question.trim().length > 300) {
                return 'Each HR question cannot exceed 300 characters'
            }
        }
    }

    return null
}

// Prepare clean story data
const getCleanStoryData = (data) => {

    const cleanData = {}

    for (const field of Object.keys(fieldLimits)) {
        if (data[field] !== undefined) {
            cleanData[field] = data[field].trim()
        }
    }

    if (data.questions !== undefined) {
        cleanData.questions = data.questions.map(question =>
            question.trim()
        )
    }

    return cleanData
}

// 1. Get all stories belonging to logged-in user
export const getStarStories = async (req, res, next) => {
    try {

        const stories = await StarStory.find({
            userId: req.user.id
        }).sort({ createdAt: -1 })

        res.status(200).json({
            stories
        })

    } catch (error) {
        next(error)
    }
}

// 2. Add a new STAR story
export const addStarStory = async (req, res, next) => {
    try {

        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                message: 'Invalid request data'
            })
        }

        const validationError = validateStoryFields(req.body)

        if (validationError) {
            return res.status(400).json({
                message: validationError
            })
        }

        const story = await StarStory.create({
            ...getCleanStoryData(req.body),
            userId: req.user.id
        })

        res.status(201).json({
            message: 'STAR story added successfully',
            story
        })

    } catch (error) {
        next(error)
    }
}

// 3. Update an existing STAR story
export const updateStarStory = async (req, res, next) => {
    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid story ID'
            })
        }

        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                message: 'Invalid request data'
            })
        }

        const validationError = validateStoryFields(req.body, true)

        if (validationError) {
            return res.status(400).json({
                message: validationError
            })
        }

        // Only the owner can update the story
        const story = await StarStory.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!story) {
            return res.status(404).json({
                message: 'STAR story not found'
            })
        }

        const cleanData = getCleanStoryData(req.body)

        Object.assign(story, cleanData)

        await story.save()

        res.status(200).json({
            message: 'STAR story updated successfully',
            story
        })

    } catch (error) {
        next(error)
    }
}

// 4. Delete an existing STAR story
export const deleteStarStory = async (req, res, next) => {
    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid story ID'
            })
        }

        // Only the owner can delete the story
        const story = await StarStory.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!story) {
            return res.status(404).json({
                message: 'STAR story not found'
            })
        }

        await story.deleteOne()

        res.status(200).json({
            message: 'STAR story deleted successfully'
        })

    } catch (error) {
        next(error)
    }
}