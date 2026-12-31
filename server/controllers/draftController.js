
import mongoose from 'mongoose'
import FormDraft from '../models/FormDraft.js'

// Allowed form names
const allowedFormNames = [
    'add-question',
    'add-company',
    'star-story',
    'mock-interview',
    'mock-interview-question'
]
// Validate form name
const isValidFormName = (formName) => {
    return (
        typeof formName === 'string' &&
        allowedFormNames.includes(formName)
    )
}

// GET /api/drafts/:formName
// Get the logged-in user's draft
export const getDraft = async (req, res, next) => {
    try {
        const { formName } = req.params

        if (!isValidFormName(formName)) {
            return res.status(400).json({
                message: 'Invalid form name.'
            })
        }

        const draft = await FormDraft.findOne({
            userId: req.user._id,
            formName
        })

        if (!draft) {
            return res.status(200).json({
                draft: null,
                message: 'No saved draft found.'
            })
        }

        res.status(200).json({
            draft
        })

    } catch (error) {
        next(error)
    }
}

// PUT /api/drafts/:formName
// Create or update a draft
export const saveDraft = async (req, res, next) => {
    try {
        const { formName } = req.params
        const { data } = req.body

        if (!isValidFormName(formName)) {
            return res.status(400).json({
                message: 'Invalid form name.'
            })
        }

        if (
            !data ||
            typeof data !== 'object' ||
            Array.isArray(data)
        ) {
            return res.status(400).json({
                message: 'Draft data must be a valid object.'
            })
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: 'Draft data cannot be empty.'
            })
        }

        // Limit draft size to avoid excessively large requests
        const dataSize = Buffer.byteLength(
            JSON.stringify(data),
            'utf8'
        )

        if (dataSize > 100000) {
            return res.status(400).json({
                message: 'Draft data cannot exceed 100 KB.'
            })
        }

        // Save one draft per user and form
        const draft = await FormDraft.findOneAndUpdate(
            {
                userId: req.user._id,
                formName
            },
            {
                $set: {
                    data,
                    savedAt: new Date()
                },
                $setOnInsert: {
                    userId: req.user._id,
                    formName
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        )

        res.status(200).json({
            message: 'Draft saved successfully.',
            draft
        })

    } catch (error) {
        // Handle duplicate draft creation safely
        if (error.code === 11000) {
            try {
                const draft = await FormDraft.findOneAndUpdate(
                    {
                        userId: req.user._id,
                        formName: req.params.formName
                    },
                    {
                        $set: {
                            data: req.body.data,
                            savedAt: new Date()
                        }
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                )

                return res.status(200).json({
                    message: 'Draft saved successfully.',
                    draft
                })

            } catch (retryError) {
                return next(retryError)
            }
        }

        next(error)
    }
}

// DELETE /api/drafts/:formName
// Delete the logged-in user's draft
export const deleteDraft = async (req, res, next) => {
    try {
        const { formName } = req.params

        if (!isValidFormName(formName)) {
            return res.status(400).json({
                message: 'Invalid form name.'
            })
        }

        const draft = await FormDraft.findOneAndDelete({
            userId: req.user._id,
            formName
        })

        if (!draft) {
            return res.status(404).json({
                message: 'Draft not found.'
            })
        }

        res.status(200).json({
            message: 'Draft deleted successfully.'
        })

    } catch (error) {
        next(error)
    }
}
