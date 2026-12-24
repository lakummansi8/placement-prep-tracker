import mongoose from 'mongoose'

import Company from '../models/Company.js'
import InterviewQuestion from '../models/InterviewQuestion.js'
import MockSession from '../models/MockSession.js'


// Create a mock interview session
export const createMockSession = async (req, res, next) => {
    try {
        const { companyId, answers } = req.body

        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: 'Valid company ID is required'
            })
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user._id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({
                message: 'At least one answer is required'
            })
        }

        const questionIds = []

        for (const item of answers) {

            if (
                !item ||
                !mongoose.isValidObjectId(item.questionId)
            ) {
                return res.status(400).json({
                    message: 'Every answer must have a valid question ID'
                })
            }

            if (
                typeof item.answer !== 'string' ||
                !item.answer.trim()
            ) {
                return res.status(400).json({
                    message: 'Every question must have a written answer'
                })
            }

            if (item.answer.length > 20000) {
                return res.status(400).json({
                    message: 'Answer cannot exceed 20000 characters'
                })
            }

            if (
                !Number.isInteger(item.seconds) ||
                item.seconds < 0 ||
                item.seconds > 86400
            ) {
                return res.status(400).json({
                    message: 'Seconds must be a valid non-negative integer'
                })
            }

            if (
                !Number.isInteger(item.selfRating) ||
                item.selfRating < 1 ||
                item.selfRating > 5
            ) {
                return res.status(400).json({
                    message: 'Self rating must be between 1 and 5'
                })
            }

            questionIds.push(item.questionId)
        }

        // Prevent the same question from being submitted twice
        const uniqueQuestionIds = new Set(
            questionIds.map(id => id.toString())
        )

        if (uniqueQuestionIds.size !== questionIds.length) {
            return res.status(400).json({
                message: 'Duplicate questions are not allowed in one session'
            })
        }

        // Verify that every question belongs to this user and company
        const validQuestions = await InterviewQuestion.find({
            _id: { $in: questionIds },
            userId: req.user._id,
            companyId: company._id
        }).select('_id')

        if (validQuestions.length !== questionIds.length) {
            return res.status(400).json({
                message: 'One or more questions are invalid or do not belong to this company'
            })
        }

        const session = await MockSession.create({

            userId: req.user._id,

            companyId: company._id,

            answers: answers.map(item => ({
                questionId: item.questionId,
                answer: item.answer.trim(),
                seconds: item.seconds,
                selfRating: item.selfRating
            }))

        })

        res.status(201).json({
            message: 'Mock interview session saved successfully',
            session
        })

    } catch (error) {
        next(error)
    }
}


// Get a mock interview session report
export const getMockSession = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid session ID'
            })
        }

        const session = await MockSession.findOne({
            _id: id,
            userId: req.user._id
        })
            .populate('companyId', 'name role')
            .populate('answers.questionId', 'question type sampleAnswer')

        if (!session) {
            return res.status(404).json({
                message: 'Mock interview session not found'
            })
        }

        res.status(200).json({
            session
        })

    } catch (error) {
        next(error)
    }
}