
import Application from '../models/Application.js'
import Company from '../models/Company.js'

// Get all applications of logged-in user
export const getApplications = async (req, res, next) => {
    try {
        const applications = await Application.find({
            userId: req.user._id
        }).populate('companyId', 'name role')

        res.status(200).json({ applications })
    } catch (error) {
        next(error)
    }
}

// Create a new application
export const createApplication = async (req, res, next) => {
    try {
        const { companyId, rounds, status } = req.body

        if (!companyId) {
            return res.status(400).json({
                message: 'Company ID is required'
            })
        }

        if (rounds !== undefined && !Array.isArray(rounds)) {
            return res.status(400).json({
                message: 'Rounds must be an array'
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

        const applicationRounds = rounds || []

        const technicalFailed = applicationRounds.some(
            round =>
                round.name?.trim().toLowerCase() === 'technical' &&
                round.result?.toLowerCase() === 'failed'
        )

        const application = await Application.create({
            userId: req.user._id,
            companyId,
            rounds: applicationRounds,
            status: technicalFailed ? 'rejected' : (status || 'in progress')
        })

        const populatedApplication = await Application.findById(application._id)
            .populate('companyId', 'name role')

        res.status(201).json({
            message: 'Application created successfully',
            application: populatedApplication
        })
    } catch (error) {
        next(error)
    }
}

// Update an existing application
export const updateApplication = async (req, res, next) => {
    try {
        const { id, companyId, rounds, status } = req.body

        if (!id) {
            return res.status(400).json({
                message: 'Application ID is required'
            })
        }

        const application = await Application.findOne({
            _id: id,
            userId: req.user._id
        })

        if (!application) {
            return res.status(404).json({
                message: 'Application not found'
            })
        }

        // Prevent adding or changing rounds after rejection
        if (
            application.status?.toLowerCase() === 'rejected' &&
            rounds !== undefined
        ) {
            return res.status(400).json({
                message: 'Cannot add or update rounds after rejection'
            })
        }

        if (companyId !== undefined) {
            const company = await Company.findOne({
                _id: companyId,
                userId: req.user._id
            })

            if (!company) {
                return res.status(404).json({
                    message: 'Company not found'
                })
            }

            application.companyId = companyId
        }

        if (rounds !== undefined) {
            if (!Array.isArray(rounds)) {
                return res.status(400).json({
                    message: 'Rounds must be an array'
                })
            }

            const technicalFailed = rounds.some(
                round =>
                    round.name?.trim().toLowerCase() === 'technical' &&
                    round.result?.toLowerCase() === 'failed'
            )

            application.rounds = rounds

            if (technicalFailed) {
                application.status = 'rejected'
            }
        }

        if (status !== undefined) {
            application.status = status
        }

        // Do not allow status to override a failed technical round
        const technicalFailed = application.rounds.some(
            round =>
                round.name?.trim().toLowerCase() === 'technical' &&
                round.result?.toLowerCase() === 'failed'
        )

        if (technicalFailed) {
            application.status = 'rejected'
        }

        await application.save()

        const updatedApplication = await Application.findById(application._id)
            .populate('companyId', 'name role')

        res.status(200).json({
            message: 'Application updated successfully',
            application: updatedApplication
        })
    } catch (error) {
        next(error)
    }
}
