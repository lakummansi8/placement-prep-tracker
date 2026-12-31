
import mongoose from 'mongoose'
import LessonCard from '../models/LessonCard.js'
import Company from '../models/Company.js'

// GET /api/lessons
// Fetch only the logged-in user's lesson cards
export const getLessons = async (req, res, next) => {
    try {
        const lessons = await LessonCard.find({
            userId: req.user._id
        })
            .populate('companyId', 'name role')
            .sort({ createdAt: -1 })

        res.status(200).json({
            lessons
        })

    } catch (error) {
        next(error)
    }
}


// POST /api/lessons
// Create a new rejection lesson card
export const createLesson = async (req, res, next) => {
    try {
        const { companyId, round, reason, nextStep } = req.body

        // Validate required fields
        if (!companyId || !round || !reason || !nextStep) {
            return res.status(400).json({
                message: 'Company, round, reason and next step are required.'
            })
        }

        // Validate company ID
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
            return res.status(400).json({
                message: 'Invalid company ID.'
            })
        }

        // Validate text fields
        if (
            typeof round !== 'string' ||
            typeof reason !== 'string' ||
            typeof nextStep !== 'string'
        ) {
            return res.status(400).json({
                message: 'Round, reason and next step must be text.'
            })
        }

        if (
            !round.trim() ||
            !reason.trim() ||
            !nextStep.trim()
        ) {
            return res.status(400).json({
                message: 'Round, reason and next step cannot be empty.'
            })
        }

        if (round.trim().length > 100) {
            return res.status(400).json({
                message: 'Round cannot exceed 100 characters.'
            })
        }

        if (reason.trim().length > 1000) {
            return res.status(400).json({
                message: 'Reason cannot exceed 1000 characters.'
            })
        }

        if (nextStep.trim().length > 1000) {
            return res.status(400).json({
                message: 'Next step cannot exceed 1000 characters.'
            })
        }

        // Check that the company belongs to the logged-in user
        const company = await Company.findOne({
            _id: companyId,
            userId: req.user._id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found or you do not have access to it.'
            })
        }

        // Create lesson card
        const lesson = await LessonCard.create({
            userId: req.user._id,
            companyId,
            round: round.trim(),
            reason: reason.trim(),
            nextStep: nextStep.trim(),
            done: false
        })

        await lesson.populate('companyId', 'name role')

        res.status(201).json({
            message: 'Lesson card created successfully.',
            lesson
        })

    } catch (error) {
        next(error)
    }
}


// PUT /api/lessons/:id
// Update a lesson card
export const updateLesson = async (req, res, next) => {
    try {
        const { id } = req.params
        const { companyId, round, reason, nextStep, done } = req.body

        // Validate lesson ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid lesson ID.'
            })
        }

        // Find only the logged-in user's lesson
        const lesson = await LessonCard.findOne({
            _id: id,
            userId: req.user._id
        })

        if (!lesson) {
            return res.status(404).json({
                message: 'Lesson card not found.'
            })
        }

        // Validate company if it is being changed
        if (companyId !== undefined) {
            if (
                typeof companyId !== 'string' ||
                !mongoose.Types.ObjectId.isValid(companyId)
            ) {
                return res.status(400).json({
                    message: 'Invalid company ID.'
                })
            }

            const company = await Company.findOne({
                _id: companyId,
                userId: req.user._id
            })

            if (!company) {
                return res.status(404).json({
                    message: 'Company not found or you do not have access to it.'
                })
            }

            lesson.companyId = companyId
        }

        // Validate and update round
        if (round !== undefined) {
            if (
                typeof round !== 'string' ||
                !round.trim() ||
                round.trim().length > 100
            ) {
                return res.status(400).json({
                    message: 'Round must be valid text of up to 100 characters.'
                })
            }

            lesson.round = round.trim()
        }

        // Validate and update reason
        if (reason !== undefined) {
            if (
                typeof reason !== 'string' ||
                !reason.trim() ||
                reason.trim().length > 1000
            ) {
                return res.status(400).json({
                    message: 'Reason must be valid text of up to 1000 characters.'
                })
            }

            lesson.reason = reason.trim()
        }

        // Validate and update next step
        if (nextStep !== undefined) {
            if (
                typeof nextStep !== 'string' ||
                !nextStep.trim() ||
                nextStep.trim().length > 1000
            ) {
                return res.status(400).json({
                    message: 'Next step must be valid text of up to 1000 characters.'
                })
            }

            lesson.nextStep = nextStep.trim()
        }

        // Validate and update completion status
        if (done !== undefined) {
            if (typeof done !== 'boolean') {
                return res.status(400).json({
                    message: 'Done must be true or false.'
                })
            }

            lesson.done = done
        }

        await lesson.save()
        await lesson.populate('companyId', 'name role')

        res.status(200).json({
            message: 'Lesson card updated successfully.',
            lesson
        })

    } catch (error) {
        next(error)
    }
}
