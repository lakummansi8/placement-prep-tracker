import mongoose from 'mongoose'

import Company from '../models/Company.js'
import InterviewQuestion from '../models/InterviewQuestion.js'

// Get questions for a company
export const getInterviewQuestions = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid company ID'
            })
        }

        const company = await Company.findOne({
            _id: id,
            userId: req.user._id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        const questions = await InterviewQuestion.find({
            companyId: company._id,
            userId: req.user._id
        }).sort({ createdAt: -1 })

        res.status(200).json({
            count: questions.length,
            questions
        })

    } catch (error) {
        next(error)
    }
}


// Add a question for a company
export const createInterviewQuestion = async (req, res, next) => {
    try {
        const { id } = req.params
        const { question, type, sampleAnswer } = req.body

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid company ID'
            })
        }

        const company = await Company.findOne({
            _id: id,
            userId: req.user._id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        if (
            typeof question !== 'string' ||
            !question.trim()
        ) {
            return res.status(400).json({
                message: 'Question is required'
            })
        }

        if (question.trim().length > 2000) {
            return res.status(400).json({
                message: 'Question cannot exceed 2000 characters'
            })
        }

        if (!['hr', 'technical'].includes(type)) {
            return res.status(400).json({
                message: 'Type must be hr or technical'
            })
        }

        if (
            sampleAnswer !== undefined &&
            typeof sampleAnswer !== 'string'
        ) {
            return res.status(400).json({
                message: 'Sample answer must be text'
            })
        }

        if (
            typeof sampleAnswer === 'string' &&
            sampleAnswer.length > 10000
        ) {
            return res.status(400).json({
                message: 'Sample answer cannot exceed 10000 characters'
            })
        }

        const newQuestion = await InterviewQuestion.create({

            userId: req.user._id,

            companyId: company._id,

            question: question.trim(),

            type,

            sampleAnswer: sampleAnswer?.trim() || ''

        })

        res.status(201).json({
            message: 'Interview question added successfully',
            question: newQuestion
        })

    } catch (error) {
        next(error)
    }
}