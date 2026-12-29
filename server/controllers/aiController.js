
import mongoose from 'mongoose'
import Company from '../models/Company.js'
import Question from '../models/Question.js'
import MockInterview from '../models/MockInterview.js'
import { askAI } from '../ai/askAI.js'
import {
    firstQuestionRules,
    firstQuestionSchema,
    mockInterviewRules,
    mockInterviewSchema
} from '../ai/mockInterview.js'
import {
    questionHintRules,
    questionHintSchema
} from '../ai/questionHint.js'
import {
    companyPlanRules,
    companyPlanSchema
} from '../ai/companyPlan.js'

const activeRequests = new Set()

export const runAIRequest = async (req, res, action) => {
    const userId = req.user.id

    if (activeRequests.has(userId)) {
        return res.status(429).json({
            message: 'AI limit reached, please try later'
        })
    }

    activeRequests.add(userId)

    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({
                message: 'AI is not available now'
            })
        }

        const result = await action()

        if (!result || typeof result !== 'object') {
            return res.status(502).json({
                message: 'Please try again'
            })
        }

        return res.json(result)

    } catch (error) {
        const status = error.status || error.statusCode

        if (
            error.message === 'AI_KEY_MISSING' ||
            status === 401 ||
            status === 403
        ) {
            return res.status(503).json({
                message: 'AI is not available now'
            })
        }

        if (status === 429) {
            return res.status(429).json({
                message: 'AI limit reached, please try later'
            })
        }

        console.error('AI request error:', error.message)

        return res.status(502).json({
            message: 'Please try again'
        })

    } finally {
        activeRequests.delete(userId)
    }
}

export const generateFirstQuestion = async (req, res) => {
    try {
        const { companyId, round } = req.body

        if (
            !mongoose.isValidObjectId(companyId) ||
            typeof round !== 'string' ||
            !round.trim()
        ) {
            return res.status(400).json({
                message: 'Please select a company and interview round'
            })
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        if (
            company.rounds.length > 0 &&
            !company.rounds.includes(round)
        ) {
            return res.status(400).json({
                message: 'Invalid interview round'
            })
        }

        return runAIRequest(req, res, async () => {
            const result = await askAI({
                rules: firstQuestionRules,
                data: {
                    company: company.name,
                    role: company.role,
                    roundType: round,
                    topics: company.topics.map(topic => topic.name)
                },
                schema: firstQuestionSchema
            })

            if (
                typeof result.question !== 'string' ||
                !result.question.trim()
            ) {
                throw new Error('INVALID_AI_REPLY')
            }

            return result
        })

    } catch (error) {
        console.error('First question error:', error.message)

        return res.status(500).json({
            message: 'Unable to generate first question'
        })
    }
}

export const generateMockInterview = async (req, res) => {
    try {
        const {
            companyId,
            round,
            previousQuestions,
            question,
            answer
        } = req.body

        if (
            !mongoose.isValidObjectId(companyId) ||
            typeof round !== 'string' ||
            !round.trim() ||
            !Array.isArray(previousQuestions) ||
            previousQuestions.length > 10 ||
            !previousQuestions.every(item =>
                typeof item === 'string' && item.length <= 500
            ) ||
            typeof question !== 'string' ||
            !question.trim() ||
            question.length > 1000 ||
            typeof answer !== 'string' ||
            !answer.trim() ||
            answer.length > 3000
        ) {
            return res.status(400).json({
                message: 'Please provide valid interview details'
            })
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        if (
            company.rounds.length > 0 &&
            !company.rounds.includes(round)
        ) {
            return res.status(400).json({
                message: 'Invalid interview round'
            })
        }

        return runAIRequest(req, res, async () => {
            const askedQuestions = [
                ...previousQuestions,
                question
            ].map(item => item.trim().toLowerCase())

            let result = null

            for (let attempt = 0; attempt < 3; attempt++) {
                result = await askAI({
                    rules: mockInterviewRules,
                    data: {
                        company: company.name,
                        role: company.role,
                        roundType: round,
                        previousQuestions: askedQuestions,
                        question,
                        studentAnswer: answer,
                        instruction: 'Your nextQuestion must be completely different from every question in previousQuestions.'
                    },
                    schema: mockInterviewSchema
                })

                if (
                    typeof result.nextQuestion === 'string' &&
                    result.nextQuestion.trim() &&
                    !askedQuestions.includes(
                        result.nextQuestion.trim().toLowerCase()
                    )
                ) {
                    return result
                }
            }

            throw new Error('DUPLICATE_QUESTION')
        })

    } catch (error) {
        console.error('Generate interview error:', error.message)

        return res.status(500).json({
            message: 'Something went wrong. Please try again.'
        })
    }
}

export const saveMockInterview = async (req, res) => {
    try {
        const { companyId, round, qa } = req.body

        if (
            !mongoose.isValidObjectId(companyId) ||
            typeof round !== 'string' ||
            !round.trim() ||
            !Array.isArray(qa) ||
            qa.length !== 5
        ) {
            return res.status(400).json({
                message: 'A complete 5-question interview is required'
            })
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        const validQA = qa.every(item =>
            item &&
            typeof item.question === 'string' &&
            item.question.trim() &&
            typeof item.answer === 'string' &&
            item.answer.trim() &&
            Number.isInteger(item.score) &&
            item.score >= 0 &&
            item.score <= 10 &&
            typeof item.improve === 'string'
        )

        if (!validQA) {
            return res.status(400).json({
                message: 'Invalid interview answers or scores'
            })
        }

        const questions = qa.map(item =>
            item.question.trim().toLowerCase()
        )

        if (new Set(questions).size !== questions.length) {
            return res.status(400).json({
                message: 'Duplicate interview questions are not allowed'
            })
        }

        const interview = await MockInterview.create({
            userId: req.user.id,
            companyId,
            round,
            qa
        })

        return res.status(201).json({
            message: 'Mock interview saved successfully',
            interview
        })

    } catch (error) {
        console.error('Save interview error:', error.message)

        return res.status(500).json({
            message: 'Unable to save mock interview'
        })
    }
}

export const getSavedMockInterview = async (req, res) => {
    try {
        const interview = await MockInterview.findOne({
            userId: req.user.id
        }).sort({ updatedAt: -1 })

        return res.json({ interview })

    } catch (error) {
        console.error('Get interview error:', error.message)

        return res.status(500).json({
            message: 'Unable to get saved mock interview'
        })
    }
}

// HINT, NOT ANSWER

export const generateQuestionHint = async (req, res) => {
    try {
        const {
            questionTitle,
            topic,
            hintNumber,
            studentTried,
            problemDescription = ''
        } = req.body

        if (
            typeof questionTitle !== 'string' ||
            !questionTitle.trim() ||
            questionTitle.length > 300 ||
            typeof topic !== 'string' ||
            !topic.trim() ||
            topic.length > 100 ||
            !Number.isInteger(hintNumber) ||
            hintNumber < 1 ||
            hintNumber > 3 ||
            typeof studentTried !== 'string' ||
            studentTried.length > 1000 ||
            typeof problemDescription !== 'string' ||
            problemDescription.length > 10000
        ) {
            return res.status(400).json({
                message: 'Please provide valid question details and hint number'
            })
        }

        if (!problemDescription.trim()) {
            return res.status(400).json({
                message: 'Please add the problem description before generating a hint'
            })
        }

        return runAIRequest(req, res, async () => {
            const result = await askAI({
                rules: questionHintRules,
                data: {
                    questionTitle: questionTitle.trim(),
                    topic: topic.trim(),
                    problemDescription: problemDescription.trim(),
                    hintNumber,
                    studentTried: studentTried.trim()
                },
                schema: questionHintSchema
            })

            if (
                !result ||
                typeof result.hint !== 'string' ||
                !result.hint.trim() ||
                result.hint.length > 1000 ||
                /```|<code|<\/code>/i.test(result.hint)
            ) {
                throw new Error('INVALID_AI_HINT')
            }

            return {
                hint: result.hint.trim()
            }
        })

    } catch (error) {
        console.error('Generate hint error:', error.message)

        return res.status(500).json({
            message: 'Unable to generate hint. Please try again.'
        })
    }
}

// COMPANY PREPARATION PLAN

const getDaysLeft = (applyBy) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const deadline = new Date(applyBy)
    deadline.setHours(0, 0, 0, 0)

    return Math.round(
        (deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    )
}

// Only allow preparation plans when the deadline is within 7 days.
const getPreparationPlanDeadlineError = (daysLeft) => {
    if (daysLeft <= 0) {
        return 'This company deadline is overdue or is today. A preparation plan cannot be generated.'
    }

    if (daysLeft > 7) {
        return 'The company deadline is more than 7 days away. You can generate your preparation plan when it is within 7 days.'
    }

    return null
}

const getSolvedQuestionsByTopic = async (userId, topics) => {
    const questions = await Question.find({
        userId
    }).select('topic')

    return topics.map(topic => {
        const count = questions.filter(question =>
            question.topic.trim().toLowerCase() ===
            topic.name.trim().toLowerCase()
        ).length

        return {
            topic: topic.name,
            solvedQuestions: count
        }
    })
}

const validatePlanDays = (days, daysLeft, allowedTopics) => {
    if (
        !Array.isArray(days) ||
        days.length !== daysLeft
    ) {
        return false
    }

    return days.every((item, index) =>
        item &&
        Number.isInteger(item.day) &&
        item.day === index + 1 &&
        typeof item.topic === 'string' &&
        item.topic.trim().length > 0 &&
        item.topic.length <= 100 &&
        allowedTopics.some(topic =>
            topic.trim().toLowerCase() === item.topic.trim().toLowerCase()
        ) &&
        typeof item.task === 'string' &&
        item.task.trim().length > 0 &&
        item.task.length <= 1000
    )
}

// Enforce topic priority in the final plan.
const arrangePlanByPriority = (days, solvedQuestions) => {
    const topicPriority = new Map(
        solvedQuestions.map((item, index) => [
            item.topic.trim().toLowerCase(),
            index
        ])
    )

    return [...days]
        .sort((a, b) => {
            const priorityA =
                topicPriority.get(a.topic.trim().toLowerCase())

            const priorityB =
                topicPriority.get(b.topic.trim().toLowerCase())

            return priorityA - priorityB
        })
        .map((item, index) => ({
            ...item,
            day: index + 1
        }))
}

export const generateCompanyPlan = async (req, res) => {
    try {
        const { companyId } = req.body

        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: 'Please select a valid company'
            })
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        if (!company.applyBy || !Number.isFinite(new Date(company.applyBy).getTime())) {
            return res.status(400).json({
                message: 'Please add a valid company date first'
            })
        }

        const daysLeft = getDaysLeft(company.applyBy)

        const deadlineError = getPreparationPlanDeadlineError(daysLeft)

        if (deadlineError) {
            return res.status(400).json({
                message: deadlineError
            })
        }

        if (!company.topics || company.topics.length === 0) {
            return res.status(400).json({
                message: 'Please add company topics before generating a plan'
            })
        }

        if (
            company.role.length > 200 ||
            company.rounds.length > 10 ||
            company.rounds.some(round =>
                typeof round !== 'string' || round.length > 100
            ) ||
            company.topics.length > 30
        ) {
            return res.status(400).json({
                message: 'Company preparation details are too long'
            })
        }

        const solvedQuestions = await getSolvedQuestionsByTopic(
            req.user.id,
            company.topics
        )

        // Lowest solved-question count comes first.
        solvedQuestions.sort((a, b) =>
            a.solvedQuestions - b.solvedQuestions
        )

        return runAIRequest(req, res, async () => {
            const result = await askAI({
                rules: companyPlanRules,
                data: {
                    role: company.role,
                    rounds: company.rounds,
                    daysLeft,
                    solvedQuestions
                },
                schema: companyPlanSchema
            })

            const allowedTopics = company.topics.map(topic => topic.name)

            if (
                !result ||
                !validatePlanDays(result.days, daysLeft, allowedTopics)
            ) {
                throw new Error('INVALID_COMPANY_PLAN')
            }

            // Reorder the AI plan using backend-calculated topic priority.
            const orderedDays = arrangePlanByPriority(
                result.days,
                solvedQuestions
            )

            return {
                days: orderedDays
            }
        })

    } catch (error) {
        console.error('Generate company plan error:', error.message)

        return res.status(500).json({
            message: 'Unable to generate company preparation plan'
        })
    }
}

export const saveCompanyPlan = async (req, res) => {
    try {
        const { companyId, days } = req.body

        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: 'Please select a valid company'
            })
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        if (!company.applyBy || !Number.isFinite(new Date(company.applyBy).getTime())) {
            return res.status(400).json({
                message: 'Company date is missing or invalid'
            })
        }

        const daysLeft = getDaysLeft(company.applyBy)

        const deadlineError = getPreparationPlanDeadlineError(daysLeft)

        if (deadlineError) {
            return res.status(400).json({
                message: deadlineError
            })
        }

        const allowedTopics = (company.topics || []).map(topic => topic.name)

        if (!validatePlanDays(days, daysLeft, allowedTopics)) {
            return res.status(400).json({
                message: 'Please provide a valid complete preparation plan'
            })
        }

        company.aiPlan = days.map(item => ({
            day: item.day,
            topic: item.topic.trim(),
            task: item.task.trim()
        }))

        await company.save()

        return res.status(200).json({
            message: 'Company preparation plan saved successfully',
            aiPlan: company.aiPlan
        })

    } catch (error) {
        console.error('Save company plan error:', error.message)

        return res.status(500).json({
            message: 'Unable to save company preparation plan'
        })
    }
}

export const getSavedCompanyPlan = async (req, res) => {
    try {
        const { companyId } = req.query

        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: 'Please select a valid company'
            })
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user.id
        }).select('name aiPlan')

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        return res.status(200).json({
            company: company.name,
            days: company.aiPlan || []
        })

    } catch (error) {
        console.error('Get saved company plan error:', error.message)

        return res.status(500).json({
            message: 'Unable to get saved company preparation plan'
        })
    }
}
