
import mongoose from 'mongoose'

import AptitudeQ from '../models/AptitudeQ.js'
import AptitudeAttempt from '../models/AptitudeAttempt.js'

// Get aptitude questions of logged-in user
export const getAptitudeQuestions = async (req, res, next) => {
    try {
        const questions = await AptitudeQ.find({
            userId: req.user._id
        })
            .select('-answer')
            .sort({ createdAt: -1 })

        res.status(200).json({
            count: questions.length,
            questions
        })

    } catch (error) {
        next(error)
    }
}

// Add a new aptitude question
export const addAptitudeQuestion = async (req, res, next) => {
    try {
        const { topic, question, options, answer } = req.body

        if (
            typeof topic !== 'string' ||
            !topic.trim() ||
            typeof question !== 'string' ||
            !question.trim() ||
            !Array.isArray(options) ||
            typeof answer !== 'string' ||
            !answer.trim()
        ) {
            return res.status(400).json({
                message: 'Please provide topic, question, options and answer'
            })
        }

        const cleanOptions = options.map(option =>
            typeof option === 'string' ? option.trim() : ''
        )

        if (
            cleanOptions.length < 2 ||
            cleanOptions.length > 6 ||
            cleanOptions.some(option => !option) ||
            new Set(cleanOptions).size !== cleanOptions.length
        ) {
            return res.status(400).json({
                message: 'Provide 2 to 6 unique, non-empty options'
            })
        }

        if (!cleanOptions.includes(answer.trim())) {
            return res.status(400).json({
                message: 'Correct answer must match one of the options'
            })
        }

        if (topic.trim().length > 100 || question.trim().length > 2000) {
            return res.status(400).json({
                message: 'Topic or question exceeds the allowed length'
            })
        }

        const aptitudeQuestion = await AptitudeQ.create({
            userId: req.user._id,
            topic: topic.trim(),
            question: question.trim(),
            options: cleanOptions,
            answer: answer.trim()
        })

        res.status(201).json({
            message: 'Aptitude question added successfully',
            question: {
                _id: aptitudeQuestion._id,
                topic: aptitudeQuestion.topic,
                question: aptitudeQuestion.question,
                options: aptitudeQuestion.options
            }
        })

    } catch (error) {
        next(error)
    }
}

// Submit a completed aptitude test
export const submitAptitudeAttempt = async (req, res, next) => {
    try {
        const { answers } = req.body

        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({
                message: 'Please submit at least one answer'
            })
        }

        if (answers.length > 200) {
            return res.status(400).json({
                message: 'A test cannot contain more than 200 questions'
            })
        }

        const questionIds = answers.map(item => item?.questionId)

        if (
            answers.some(item =>
                !item ||
                typeof item.questionId !== 'string' ||
                !mongoose.Types.ObjectId.isValid(item.questionId) ||
                typeof item.selectedAnswer !== 'string'
            )
        ) {
            return res.status(400).json({
                message: 'Invalid question or selected answer'
            })
        }

        if (new Set(questionIds).size !== questionIds.length) {
            return res.status(400).json({
                message: 'Duplicate questions are not allowed'
            })
        }

        // Only fetch questions belonging to the logged-in user
        const questions = await AptitudeQ.find({
            _id: { $in: questionIds },
            userId: req.user._id
        })

        if (questions.length !== answers.length) {
            return res.status(403).json({
                message: 'One or more questions do not belong to your account'
            })
        }

        const answerMap = new Map(
            answers.map(item => [
                item.questionId,
                item.selectedAnswer.trim()
            ])
        )

        let score = 0

        const topicMap = new Map()

        questions.forEach(question => {
            const topic = question.topic

            if (!topicMap.has(topic)) {
                topicMap.set(topic, {
                    topic,
                    score: 0,
                    total: 0
                })
            }

            const topicResult = topicMap.get(topic)
            topicResult.total += 1

            const selectedAnswer = answerMap.get(
                question._id.toString()
            )

            // Blank answers are automatically counted as incorrect
            if (selectedAnswer === question.answer) {
                score += 1
                topicResult.score += 1
            }
        })

        const topicScores = Array.from(topicMap.values()).map(item => ({
            ...item,
            accuracy: Number(
                ((item.score / item.total) * 100).toFixed(2)
            )
        }))

        const attempt = await AptitudeAttempt.create({
            userId: req.user._id,
            score,
            total: questions.length,
            topicScores
        })

        res.status(201).json({
            message: 'Aptitude test submitted successfully',
            result: {
                _id: attempt._id,
                score: attempt.score,
                total: attempt.total,
                accuracy: Number(
                    ((score / questions.length) * 100).toFixed(2)
                ),
                topicScores: attempt.topicScores,
                takenAt: attempt.takenAt
            }
        })

    } catch (error) {
        next(error)
    }
}
