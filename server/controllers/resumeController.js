import mongoose from 'mongoose'
import fs from 'fs/promises'
import path from 'path'

import Resume from '../models/Resume.js'
import Company from '../models/Company.js'

// Get All Resumes
export const getResumes = async (req, res, next) => {
    try {
        const resumes = await Resume.find({
            userId: req.user.id
        }).select('-filePath')

        res.status(200).json(resumes)

    } catch (error) {
        next(error)
    }
}

// Upload Resume
export const uploadResume = async (req, res, next) => {
    try {
        const { title, version } = req.body

        if (
            typeof title !== 'string' ||
            !title.trim() ||
            typeof version !== 'string' ||
            !version.trim()
        ) {
            if (req.file) {
                await fs.unlink(req.file.path).catch(() => {})
            }

            return res.status(400).json({
                message: 'Resume title and version are required'
            })
        }

        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload a resume file'
            })
        }

        const resume = await Resume.create({
            userId: req.user.id,
            title: title.trim(),
            version: version.trim(),
            filePath: req.file.path
        })

        res.status(201).json({
            message: 'Resume uploaded successfully',
            resume: {
                _id: resume._id,
                title: resume.title,
                version: resume.version,
                createdAt: resume.createdAt
            }
        })

    } catch (error) {
        if (req.file) {
            await fs.unlink(req.file.path).catch(() => {})
        }

        next(error)
    }
}

// Delete Resume
export const deleteResume = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid resume ID'
            })
        }

        const resume = await Resume.findOne({
            _id: id,
            userId: req.user.id
        })

        if (!resume) {
            return res.status(404).json({
                message: 'Resume not found'
            })
        }

        // Remove this resume link from the user's companies
        await Company.updateMany(
            {
                resumeId: resume._id,
                userId: req.user.id
            },
            {
                $set: { resumeId: null }
            }
        )

        await Resume.deleteOne({
            _id: resume._id,
            userId: req.user.id
        })

        // Delete the local file
        await fs.unlink(resume.filePath).catch(() => {})

        res.status(200).json({
            message: 'Resume deleted successfully'
        })

    } catch (error) {
        next(error)
    }
}

// Download Resume File
export const getResumeFile = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid resume ID'
            })
        }

        const resume = await Resume.findOne({
            _id: id,
            userId: req.user.id
        })

        if (!resume) {
            return res.status(404).json({
                message: 'Resume not found'
            })
        }

        const uploadDirectory = path.resolve(
            process.env.RESUME_UPLOAD_DIR || 'uploads/resumes'
        )

        const filePath = path.resolve(resume.filePath)

        if (!filePath.startsWith(uploadDirectory + path.sep)) {
            return res.status(400).json({
                message: 'Invalid resume file path'
            })
        }

        res.download(
            filePath,
            `${resume.title}${path.extname(filePath)}`,
            (error) => {
                if (error && !res.headersSent) {
                    next(error)
                }
            }
        )

    } catch (error) {
        next(error)
    }
}

// Get Resume Statistics
export const getResumeStats = async (req, res, next) => {
    try {
        const resumes = await Resume.find({
            userId: req.user.id
        }).select('-filePath')

        const companies = await Company.find({
            userId: req.user.id,
            resumeId: { $ne: null }
        }).select('resumeId status')

        const stats = resumes.map(resume => {
            const applications = companies.filter(company =>
                company.resumeId?.toString() === resume._id.toString()
            )

            const interviewCount = applications.filter(company =>
                company.status === 'interview'
            ).length

            const applicationCount = applications.length

            const interviewRate = applicationCount > 0
                ? Math.round(
                    (interviewCount / applicationCount) * 100
                )
                : 0

            return {
                _id: resume._id,
                title: resume.title,
                version: resume.version,
                applicationCount,
                interviewCount,
                interviewRate
            }
        })

        res.status(200).json(stats)

    } catch (error) {
        next(error)
    }
}