
import mongoose from 'mongoose'
import Company from '../models/Company.js'
import Question from '../models/Question.js'
import Resume from '../models/Resume.js'
import ActivityLog from '../models/ActivityLog.js'

const allowedStatus = [
    'preparing',
    'applied',
    'interview',
    'selected',
    'rejected'
]

const getCompanyData = (company) => ({
    name: company.name,
    role: company.role,
    rounds: company.rounds,
    topics: company.topics,
    applyBy: company.applyBy,
    status: company.status,
    resumeId: company.resumeId
})

// Validate company topics
const validateTopics = (topics) => {
    if (!Array.isArray(topics)) {
        return 'Topics must be an array'
    }

    const names = []

    for (const topic of topics) {
        if (
            !topic ||
            typeof topic.name !== 'string' ||
            !topic.name.trim()
        ) {
            return 'Every topic must have a valid name'
        }

        if (
            typeof topic.weight !== 'number' ||
            !Number.isInteger(topic.weight) ||
            topic.weight < 1 ||
            topic.weight > 5
        ) {
            return 'Topic weight must be an integer between 1 and 5'
        }

        const normalizedName = topic.name.trim().toLowerCase()

        if (names.includes(normalizedName)) {
            return 'Duplicate topics are not allowed'
        }

        names.push(normalizedName)
    }

    return null
}

// Validate resume ownership
const validateResume = async (resumeId, userId) => {
    if (resumeId === null || resumeId === '') {
        return null
    }

    if (
        typeof resumeId !== 'string' ||
        !mongoose.Types.ObjectId.isValid(resumeId)
    ) {
        return 'Invalid resume ID'
    }

    const resume = await Resume.findOne({
        _id: resumeId,
        userId
    })

    if (!resume) {
        return 'Resume not found'
    }

    return null
}

// Get All Companies
export const getCompanies = async (req, res, next) => {
    try {
        const companies = await Company.find({
            userId: req.user.id
        })

        res.status(200).json(companies)

    } catch (error) {
        next(error)
    }
}

// Create Company
export const createCompany = async (req, res, next) => {
    try {
        const {
            name,
            role,
            rounds,
            topics,
            applyBy,
            status,
            resumeId
        } = req.body

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            typeof role !== 'string' ||
            !role.trim()
        ) {
            return res.status(400).json({
                message: 'Company name and role are required'
            })
        }

        if (
            rounds !== undefined &&
            (!Array.isArray(rounds) ||
                !rounds.every(r => typeof r === 'string'))
        ) {
            return res.status(400).json({
                message: 'Rounds must be an array of strings'
            })
        }

        if (topics !== undefined) {
            const topicError = validateTopics(topics)

            if (topicError) {
                return res.status(400).json({
                    message: topicError
                })
            }
        }

        if (status && !allowedStatus.includes(status)) {
            return res.status(400).json({
                message: 'Invalid company status'
            })
        }

        if (
            applyBy &&
            !Number.isFinite(new Date(applyBy).getTime())
        ) {
            return res.status(400).json({
                message: 'Invalid application date'
            })
        }

        if (resumeId !== undefined && resumeId !== null && resumeId !== '') {
            const resumeError = await validateResume(resumeId, req.user.id)

            if (resumeError) {
                return res.status(400).json({
                    message: resumeError
                })
            }
        }

        const company = await Company.create({
            userId: req.user.id,
            name: name.trim(),
            role: role.trim(),
            rounds,
            topics: topics ?? [],
            applyBy: applyBy || undefined,
            status,
            resumeId: resumeId || null
        })

        await ActivityLog.create({
            userId: req.user.id,
            action: 'created',
            entity: 'company',
            entityId: company._id,
            before: null,
            after: getCompanyData(company)
        })

        res.status(201).json({
            message: 'Company added successfully',
            company
        })

    } catch (error) {
        next(error)
    }
}

// Update Company
export const updateCompany = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid company ID'
            })
        }

        const company = await Company.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        const before = getCompanyData(company)

        const {
            name,
            role,
            rounds,
            topics,
            applyBy,
            status,
            resumeId
        } = req.body

        if (
            name !== undefined &&
            (typeof name !== 'string' || !name.trim())
        ) {
            return res.status(400).json({
                message: 'Invalid company name'
            })
        }

        if (
            role !== undefined &&
            (typeof role !== 'string' || !role.trim())
        ) {
            return res.status(400).json({
                message: 'Invalid role'
            })
        }

        if (
            rounds !== undefined &&
            (!Array.isArray(rounds) ||
                !rounds.every(r => typeof r === 'string'))
        ) {
            return res.status(400).json({
                message: 'Rounds must be an array of strings'
            })
        }

        if (topics !== undefined) {
            const topicError = validateTopics(topics)

            if (topicError) {
                return res.status(400).json({
                    message: topicError
                })
            }
        }

        if (status !== undefined && !allowedStatus.includes(status)) {
            return res.status(400).json({
                message: 'Invalid company status'
            })
        }

        if (
            applyBy !== undefined &&
            applyBy !== null &&
            applyBy !== '' &&
            !Number.isFinite(new Date(applyBy).getTime())
        ) {
            return res.status(400).json({
                message: 'Invalid application date'
            })
        }

        if (resumeId !== undefined) {
            const resumeError = await validateResume(resumeId, req.user.id)

            if (resumeError) {
                return res.status(400).json({
                    message: resumeError
                })
            }

            company.resumeId = resumeId || null
        }

        if (name !== undefined) company.name = name.trim()
        if (role !== undefined) company.role = role.trim()
        if (rounds !== undefined) company.rounds = rounds
        if (topics !== undefined) company.topics = topics
        if (status !== undefined) company.status = status

        if (applyBy !== undefined) {
            company.applyBy = applyBy || null
        }

        await company.save()

        await ActivityLog.create({
            userId: req.user.id,
            action: 'updated',
            entity: 'company',
            entityId: company._id,
            before,
            after: getCompanyData(company)
        })

        res.status(200).json({
            message: 'Company updated successfully',
            company
        })

    } catch (error) {
        next(error)
    }
}

// Delete Company
export const deleteCompany = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid company ID'
            })
        }

        const company = await Company.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        const before = getCompanyData(company)

        await company.deleteOne()

        await ActivityLog.create({
            userId: req.user.id,
            action: 'deleted',
            entity: 'company',
            entityId: company._id,
            before,
            after: null
        })

        res.status(200).json({
            message: 'Company deleted successfully'
        })

    } catch (error) {
        next(error)
    }
}

// Get Company Readiness
export const getCompanyReadiness = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid company ID'
            })
        }

        const company = await Company.findOne({
            _id: id,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        if (!company.topics || company.topics.length === 0) {
            return res.status(200).json({
                company: company.name,
                readinessScore: 0,
                totalWeight: 0,
                topics: [],
                weakTopics: [],
                message: 'Add company topics to calculate readiness'
            })
        }

        const questions = await Question.find({
            userId: req.user.id
        }).select('topic revisions')

        const topicResults = company.topics.map(companyTopic => {
            const normalizedName = companyTopic.name.trim().toLowerCase()

            const matchingQuestions = questions.filter(question =>
                question.topic.trim().toLowerCase() === normalizedName
            )

            let strength = 0

            if (matchingQuestions.length > 0) {
                const totalStrength = matchingQuestions.reduce(
                    (total, question) => {
                        const revisionCount = question.revisions?.length ?? 0

                        const questionStrength = Math.min(
                            100,
                            40 + revisionCount * 20
                        )

                        return total + questionStrength
                    },
                    0
                )

                strength = Math.round(
                    totalStrength / matchingQuestions.length
                )
            }

            return {
                name: companyTopic.name,
                weight: companyTopic.weight,
                strength,
                questionCount: matchingQuestions.length,
                insufficientData: matchingQuestions.length === 0,
                contribution: strength * companyTopic.weight
            }
        })

        const totalWeight = topicResults.reduce(
            (total, topic) => total + topic.weight,
            0
        )

        const totalContribution = topicResults.reduce(
            (total, topic) => total + topic.contribution,
            0
        )

        const readinessScore = totalWeight > 0
            ? Math.round(totalContribution / totalWeight)
            : 0

        const weakTopics = topicResults.filter(
            topic => topic.strength < 60
        )

        res.status(200).json({
            company: company.name,
            readinessScore,
            totalWeight,
            topics: topicResults,
            weakTopics,
            message: 'Company readiness calculated successfully'
        })

    } catch (error) {
        next(error)
    }
}
