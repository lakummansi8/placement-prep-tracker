
import Question from '../models/Question.js'

// 1. Get all questions
export const getQuestions = async (req, res) => {
    try {
        const filter = {
            userId: req.user.id
        }

        if (req.query.topic) {
            filter.topic = req.query.topic
        }

        if (req.query.difficulty) {
            filter.difficulty = req.query.difficulty.toLowerCase()
        }

        const questions = await Question.find(filter)

        res.status(200).json({
            questions
        })
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


// 2. Add a new question

export const addQuestion = async (req, res) => {
    try {
        const { title, link, topic, difficulty, notes } = req.body

        if (!title || !topic || !difficulty) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            })
        }

        if (!['easy', 'medium', 'hard'].includes(difficulty.toLowerCase())) {
            return res.status(400).json({
                message: 'Difficulty must be easy, medium or hard'
            })
        }

        const solvedOn = new Date()

        const question = await Question.create({
            userId: req.user.id,
            title,
            link,
            topic,
            difficulty: difficulty.toLowerCase(),
            solvedOn,
            notes,
            revisions: [],
            nextRevision: new Date(
                solvedOn.getTime() + 3 * 24 * 60 * 60 * 1000
            )
        })

        res.status(201).json({
            message: 'Question added successfully',
            question
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


// 3. Update a question
export const updateQuestion = async (req, res) => {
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

        const { title, link, topic, difficulty, solvedOn, notes } = req.body

        if (title !== undefined) question.title = title
        if (link !== undefined) question.link = link
        if (topic !== undefined) question.topic = topic
        if (notes !== undefined) question.notes = notes

        if (difficulty !== undefined) {
            if (!['easy', 'medium', 'hard'].includes(difficulty.toLowerCase())) {
                return res.status(400).json({
                    message: 'Invalid difficulty'
                })
            }
            question.difficulty = difficulty.toLowerCase()
        }

        if (solvedOn !== undefined) {
            if (isNaN(Date.parse(solvedOn))) {
                return res.status(400).json({
                    message: 'Invalid solved date'
                })
            }
            question.solvedOn = solvedOn
        }

        await question.save()

        res.status(200).json({
            message: 'Question updated successfully',
            question
        })
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


// 4. Delete a question
export const deleteQuestion = async (req, res) => {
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

        await question.deleteOne()

        res.status(200).json({
            message: 'Question deleted successfully'
        })
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


// 5. Get questions due for revision
export const getDueQuestions = async (req, res) => {
    try {
        const today = new Date()
        today.setHours(23, 59, 59, 999)

        const questions = await Question.find({
            userId: req.user.id,
            nextRevision: { $lte: today }
        })

        res.status(200).json({
            questions
        })
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


// 6. Revise a question
export const reviseQuestion = async (req, res) => {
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

        question.revisions.push(new Date())

        if (question.revisions.length === 1) {
            question.nextRevision = new Date(question.solvedOn)
            question.nextRevision.setDate(question.solvedOn.getDate() + 7)
        }
        else if (question.revisions.length === 2) {
            question.nextRevision = new Date(question.solvedOn)
            question.nextRevision.setDate(question.solvedOn.getDate() + 15)
        }
        else {
            question.nextRevision = null
        }

        await question.save()

        res.status(200).json({
            message: 'Revision completed successfully',
            question
        })
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


// 7. Get topic-wise statistics
export const getTopicStats = async (req, res) => {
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

        res.status(200).json({
            stats
        })
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
