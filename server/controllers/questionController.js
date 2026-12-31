
import mongoose from 'mongoose'
import Question from '../models/Question.js'
import ActivityLog from '../models/ActivityLog.js'
import TagLink from '../models/TagLink.js'
import ColourTag from '../models/ColourTag.js'
import StickyNote from '../models/StickyNote.js'

// Helper function to add days to a date
const addDays = (date, days) => {
    const result = new Date(date)
    result.setDate(result.getDate() + days)
    return result
}

const getQuestionData = (question) => ({
    title: question.title,
    link: question.link,
    topic: question.topic,
    difficulty: question.difficulty,
    solvedOn: question.solvedOn,
    problemDescription: question.problemDescription || '',
    notes: question.notes
})

// 1. Get all questions with their assigned colour tags
export const getQuestions = async (req, res, next) => {
    try {
        const filter = {
            userId: req.user.id
        }

        if (req.query.topic) {
            filter.topic = {
                $regex: `^${req.query.topic.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                $options: 'i'
            }
        }

        if (req.query.difficulty) {
            filter.difficulty = req.query.difficulty.toLowerCase()
        }

        if (req.query.tagId) {
            if (!mongoose.Types.ObjectId.isValid(req.query.tagId)) {
                return res.status(400).json({
                    message: 'Invalid tag ID'
                })
            }

            const tag = await ColourTag.findOne({
                _id: req.query.tagId,
                userId: req.user.id
            })

            if (!tag) {
                return res.status(404).json({
                    message: 'Tag not found'
                })
            }

            const matchingLinks = await TagLink.find({
                userId: req.user.id,
                tagId: tag._id
            }).select('recordId')

            filter._id = {
                $in: matchingLinks.map(link => link.recordId)
            }
        }

        const questions = await Question.find(filter).sort({
            solvedOn: -1
        })

        const questionIds = questions.map(question => question._id)

        const tagLinks = await TagLink.find({
            userId: req.user.id,
            recordId: { $in: questionIds }
        }).populate({
            path: 'tagId',
            model: ColourTag,
            match: { userId: req.user.id }
        })

        const tagsByQuestion = {}

        tagLinks.forEach(link => {
            if (!link.tagId) return

            const questionId = link.recordId.toString()

            if (!tagsByQuestion[questionId]) {
                tagsByQuestion[questionId] = []
            }

            tagsByQuestion[questionId].push({
                _id: link.tagId._id,
                name: link.tagId.name,
                colour: link.tagId.colour
            })
        })

        const questionsWithTags = questions.map(question => {
            const questionObject = question.toObject()

            return {
                ...questionObject,
                tags: tagsByQuestion[question._id.toString()] || []
            }
        })

        res.status(200).json({
            questions: questionsWithTags
        })
    } catch (error) {
        next(error)
    }
}

// 2. Add a new question
export const addQuestion = async (req, res, next) => {
    try {
        let {
            title,
            link,
            topic,
            difficulty,
            solvedOn,
            notes,
            problemDescription
        } = req.body

        if (
            typeof title !== 'string' ||
            typeof topic !== 'string' ||
            typeof difficulty !== 'string'
        ) {
            return res.status(400).json({
                message: 'Title, topic and difficulty must be valid text'
            })
        }

        title = title.trim()
        topic = topic.trim()
        difficulty = difficulty.trim().toLowerCase()

        if (!title || !topic || !difficulty) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            })
        }

        if (!['easy', 'medium', 'hard'].includes(difficulty)) {
            return res.status(400).json({
                message: 'Difficulty must be easy, medium or hard'
            })
        }

        if (link !== undefined && typeof link !== 'string') {
            return res.status(400).json({
                message: 'Link must be valid text'
            })
        }

        if (notes !== undefined && typeof notes !== 'string') {
            return res.status(400).json({
                message: 'Notes must be valid text'
            })
        }

        if (problemDescription !== undefined) {
            if (
                typeof problemDescription !== 'string' ||
                problemDescription.length > 10000
            ) {
                return res.status(400).json({
                    message: 'Problem description must be text with a maximum of 10000 characters'
                })
            }
        }

        const questionDate = solvedOn ? new Date(solvedOn) : new Date()

        if (isNaN(questionDate.getTime())) {
            return res.status(400).json({
                message: 'Invalid solved date'
            })
        }

        const question = await Question.create({
            userId: req.user.id,
            title,
            link: link?.trim() || '',
            topic,
            difficulty,
            solvedOn: questionDate,
            notes: notes?.trim() || '',
            problemDescription: problemDescription?.trim() || '',
            revisions: [],
            nextRevision: addDays(questionDate, 3)
        })

        await ActivityLog.create({
            userId: req.user.id,
            action: 'created',
            entity: 'question',
            entityId: question._id,
            before: null,
            after: getQuestionData(question)
        })

        res.status(201).json({
            message: 'Question added successfully',
            question
        })
    } catch (error) {
        next(error)
    }
}

// 3. Update a question
export const updateQuestion = async (req, res, next) => {
    try {
        const question = await Question.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            })
        }

        const before = getQuestionData(question)

        const {
            title,
            link,
            topic,
            difficulty,
            solvedOn,
            notes,
            problemDescription
        } = req.body

        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({
                    message: 'Title cannot be empty'
                })
            }

            question.title = title.trim()
        }

        if (topic !== undefined) {
            if (typeof topic !== 'string' || !topic.trim()) {
                return res.status(400).json({
                    message: 'Topic cannot be empty'
                })
            }

            question.topic = topic.trim()
        }

        if (link !== undefined) {
            if (typeof link !== 'string') {
                return res.status(400).json({
                    message: 'Link must be valid text'
                })
            }

            question.link = link.trim()
        }

        if (notes !== undefined) {
            if (typeof notes !== 'string') {
                return res.status(400).json({
                    message: 'Notes must be valid text'
                })
            }

            question.notes = notes.trim()
        }

        if (problemDescription !== undefined) {
            if (
                typeof problemDescription !== 'string' ||
                problemDescription.length > 10000
            ) {
                return res.status(400).json({
                    message: 'Problem description must be text with a maximum of 10000 characters'
                })
            }

            question.problemDescription = problemDescription.trim()
        }

        if (difficulty !== undefined) {
            if (
                typeof difficulty !== 'string' ||
                !['easy', 'medium', 'hard'].includes(difficulty.trim().toLowerCase())
            ) {
                return res.status(400).json({
                    message: 'Difficulty must be easy, medium or hard'
                })
            }

            question.difficulty = difficulty.trim().toLowerCase()
        }

        if (solvedOn !== undefined) {
            const questionDate = new Date(solvedOn)

            if (!solvedOn || isNaN(questionDate.getTime())) {
                return res.status(400).json({
                    message: 'Invalid solved date'
                })
            }

            question.solvedOn = questionDate

            if (question.revisions.length === 0) {
                question.nextRevision = addDays(questionDate, 3)
            }
        }

        await question.save()

        await ActivityLog.create({
            userId: req.user.id,
            action: 'updated',
            entity: 'question',
            entityId: question._id,
            before,
            after: getQuestionData(question)
        })

        res.status(200).json({
            message: 'Question updated successfully',
            question
        })
    } catch (error) {
        next(error)
    }
}

// 4. Delete a question
export const deleteQuestion = async (req, res, next) => {
    try {
        const question = await Question.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            })
        }

        const before = getQuestionData(question)

        await TagLink.deleteMany({
            userId: req.user.id,
            recordId: question._id
        })

        // Remove this user's sticky note for the deleted question
        await StickyNote.deleteOne({
            userId: req.user.id,
            recordId: question._id
        })

        await question.deleteOne()

        await ActivityLog.create({
            userId: req.user.id,
            action: 'deleted',
            entity: 'question',
            entityId: question._id,
            before,
            after: null
        })

        res.status(200).json({
            message: 'Question deleted successfully'
        })
    } catch (error) {
        next(error)
    }
}

// 5. Delete multiple questions
export const bulkDeleteQuestions = async (req, res, next) => {
    try {
        const { questionIds } = req.body

        // Validate input
        if (!Array.isArray(questionIds)) {
            return res.status(400).json({
                message: 'questionIds must be an array'
            })
        }

        if (questionIds.length === 0) {
            return res.status(400).json({
                message: 'Please select at least one question'
            })
        }

        if (questionIds.length > 100) {
            return res.status(400).json({
                message: 'You can delete a maximum of 100 questions at once'
            })
        }

        // Validate every ID
        const invalidIds = questionIds.some(
            id =>
                typeof id !== 'string' ||
                !/^[0-9a-fA-F]{24}$/.test(id) ||
                !mongoose.Types.ObjectId.isValid(id)
        )

        if (invalidIds) {
            return res.status(400).json({
                message: 'One or more question IDs are invalid'
            })
        }

        // Reject duplicate IDs
        const uniqueIds = [...new Set(questionIds)]

        if (uniqueIds.length !== questionIds.length) {
            return res.status(400).json({
                message: 'Duplicate question IDs are not allowed'
            })
        }

        const objectIds = uniqueIds.map(
            id => new mongoose.Types.ObjectId(id)
        )

        // Find only questions belonging to the logged-in user
        const questions = await Question.find({
            _id: { $in: objectIds },
            userId: req.user.id
        })

        // Do not delete anything if even one question is missing
        // or belongs to another user
        if (questions.length !== objectIds.length) {
            return res.status(404).json({
                message: 'One or more selected questions were not found or you are not authorized to delete them'
            })
        }

        // Delete only the verified questions owned by this user
        const deleteResult = await Question.deleteMany({
            _id: { $in: objectIds },
            userId: req.user.id
        })

        if (deleteResult.deletedCount !== objectIds.length) {
            return res.status(409).json({
                message: 'Some questions could not be deleted. Please refresh and try again.'
            })
        }

        // Record each deletion in the existing activity log
        const activityLogs = questions.map(question => ({
            userId: req.user.id,
            action: 'deleted',
            entity: 'question',
            entityId: question._id,
            before: getQuestionData(question),
            after: null
        }))

        await ActivityLog.insertMany(activityLogs)

        res.status(200).json({
            message: `${deleteResult.deletedCount} questions deleted successfully`,
            deletedCount: deleteResult.deletedCount
        })
    } catch (error) {
        next(error)
    }
}

// 6. Get questions due for revision
export const getDueQuestions = async (req, res, next) => {
    try {
        const today = new Date()
        today.setHours(23, 59, 59, 999)

        const questions = await Question.find({
            userId: req.user.id,
            nextRevision: { $lte: today }
        })

        res.status(200).json({ questions })
    } catch (error) {
        next(error)
    }
}

// 7. Revise a question
export const reviseQuestion = async (req, res, next) => {
    try {
        const question = await Question.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            })
        }

        const before = {
            revisions: [...question.revisions],
            nextRevision: question.nextRevision
        }

        const revisedOn = new Date()

        question.revisions.push(revisedOn)

        const revisionCount = question.revisions.length
        const daysToAdd = revisionCount === 1 ? 7 : 15

        question.nextRevision = addDays(revisedOn, daysToAdd)

        await question.save()

        await ActivityLog.create({
            userId: req.user.id,
            action: 'revised',
            entity: 'question',
            entityId: question._id,
            before,
            after: {
                revisions: question.revisions,
                nextRevision: question.nextRevision
            }
        })

        res.status(200).json({
            message: 'Revision completed successfully',
            question
        })
    } catch (error) {
        next(error)
    }
}

// 8. Get topic-wise statistics
export const getTopicStats = async (req, res, next) => {
    try {
        const questions = await Question.find({
            userId: req.user.id
        })

        const stats = {}

        for (let i = 0; i < questions.length; i++) {
            const topic = questions[i].topic

            if (!stats[topic]) {
                stats[topic] = 0
            }

            stats[topic]++
        }

        const sortedStats = Object.fromEntries(
            Object.entries(stats).sort(([a], [b]) => a.localeCompare(b))
        )

        res.status(200).json({ stats: sortedStats })
    } catch (error) {
        next(error)
    }
}

// 9. Get current coding streak
export const getStreak = async (req, res, next) => {
    try {
        const questions = await Question.find(
            { userId: req.user.id },
            { solvedOn: 1, _id: 0 }
        ).lean()

        const getDateKey = (date) => {
            return new Intl.DateTimeFormat('en-CA', {
                timeZone: 'Asia/Kolkata',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).format(new Date(date))
        }

        const solvedDates = new Set(
            questions.map(question => getDateKey(question.solvedOn))
        )

        const today = getDateKey(new Date())
        const todayDate = new Date(`${today}T00:00:00Z`)

        const yesterdayDate = new Date(todayDate)
        yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1)

        const yesterday = yesterdayDate.toISOString().split('T')[0]

        let currentDate

        if (solvedDates.has(today)) {
            currentDate = today
        } else if (solvedDates.has(yesterday)) {
            currentDate = yesterday
        } else {
            return res.status(200).json({ streak: 0 })
        }

        let streak = 0

        while (solvedDates.has(currentDate)) {
            streak++

            const previousDate = new Date(`${currentDate}T00:00:00Z`)
            previousDate.setUTCDate(previousDate.getUTCDate() - 1)

            currentDate = previousDate.toISOString().split('T')[0]
        }

        res.status(200).json({ streak })
    } catch (error) {
        next(error)
    }
}

// 10. Get weak questions due for revisit
export const getRevisitQuestions = async (req, res, next) => {
    try {
        const today = new Date()
        today.setHours(23, 59, 59, 999)

        const questions = await Question.find({
            userId: req.user.id,
            revisitStage: { $in: ['first', 'second'] },
            revisitOn: { $lte: today }
        }).sort({ revisitOn: 1 })

        res.status(200).json({ questions })
    } catch (error) {
        next(error)
    }
}

// 11. Mark a question weak or complete its revisit
export const updateQuestionRevisit = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid question ID'
            })
        }

        const { action } = req.body

        if (!['mark-weak', 'complete'].includes(action)) {
            return res.status(400).json({
                message: 'Action must be mark-weak or complete'
            })
        }

        const question = await Question.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            })
        }

        if (action === 'mark-weak') {
            if (['first', 'second'].includes(question.revisitStage)) {
                return res.status(400).json({
                    message: 'This question is already in the weak revisit queue'
                })
            }

            question.revisitStage = 'first'
            question.revisitOn = addDays(new Date(), 3)

            await question.save()

            return res.status(200).json({
                message: 'Question marked weak. First revisit scheduled after 3 days.',
                question
            })
        }

        const today = new Date()
        today.setHours(23, 59, 59, 999)

        if (!['first', 'second'].includes(question.revisitStage)) {
            return res.status(400).json({
                message: 'This question has no pending weak revisit'
            })
        }

        if (!question.revisitOn || question.revisitOn > today) {
            return res.status(400).json({
                message: 'This question is not due for revisit yet'
            })
        }

        if (question.revisitStage === 'first') {
            question.revisitStage = 'second'
            question.revisitOn = addDays(new Date(), 7)

            await question.save()

            return res.status(200).json({
                message: 'First revisit completed. Second revisit scheduled after 7 days.',
                question
            })
        }

        question.revisitStage = 'completed'
        question.revisitOn = null

        await question.save()

        res.status(200).json({
            message: 'Weak revisit process completed successfully.',
            question
        })
    } catch (error) {
        next(error)
    }
}

// 11. Get the logged-in user's sticky note for a question
export const getStickyNote = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid question ID'
            })
        }

        const question = await Question.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).select('_id')

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            })
        }

        const note = await StickyNote.findOne({
            userId: req.user.id,
            recordId: question._id
        }).select('text updatedAt')

        res.status(200).json({
            note: note || null
        })
    } catch (error) {
        next(error)
    }
}

// 12. Create, update, or clear the logged-in user's sticky note
export const saveStickyNote = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid question ID'
            })
        }

        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body) ||
            Object.keys(req.body).length !== 1 ||
            typeof req.body.text !== 'string'
        ) {
            return res.status(400).json({
                message: 'Please provide valid note text'
            })
        }

        const text = req.body.text.trim()

        if (text.length > 2000) {
            return res.status(400).json({
                message: 'Sticky note cannot exceed 2000 characters'
            })
        }

        const question = await Question.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).select('_id')

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            })
        }

        // Empty text clears the user's note
        if (!text) {
            await StickyNote.deleteOne({
                userId: req.user.id,
                recordId: question._id
            })

            return res.status(200).json({
                message: 'Sticky note cleared successfully',
                note: null
            })
        }

        const note = await StickyNote.findOneAndUpdate(
            {
                userId: req.user.id,
                recordId: question._id
            },
            {
                $set: {
                    text,
                    updatedAt: new Date()
                },
                $setOnInsert: {
                    userId: req.user.id,
                    recordId: question._id
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        ).select('text updatedAt')

        res.status(200).json({
            message: 'Sticky note saved successfully',
            note
        })
    } catch (error) {
        next(error)
    }
}
