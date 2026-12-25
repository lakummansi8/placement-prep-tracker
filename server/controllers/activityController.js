
import mongoose from 'mongoose'
import ActivityLog from '../models/ActivityLog.js'

// Get activity history of logged-in user
export const getActivities = async (req, res, next) => {
    try {
        const { entity, from, to } = req.query

        const filter = {
            userId: req.user.id
        }

        if (entity !== undefined) {
            if (
                typeof entity !== 'string' ||
                !entity.trim()
            ) {
                return res.status(400).json({
                    message: 'Invalid entity filter'
                })
            }

            filter.entity = entity.trim().toLowerCase()
        }

        if (from || to) {
            filter.createdAt = {}

            if (from) {
                const fromDate = new Date(from)

                if (isNaN(fromDate.getTime())) {
                    return res.status(400).json({
                        message: 'Invalid start date'
                    })
                }

                filter.createdAt.$gte = fromDate
            }

            if (to) {
                const toDate = new Date(to)

                if (isNaN(toDate.getTime())) {
                    return res.status(400).json({
                        message: 'Invalid end date'
                    })
                }

                toDate.setHours(23, 59, 59, 999)
                filter.createdAt.$lte = toDate
            }

            if (
                filter.createdAt.$gte &&
                filter.createdAt.$lte &&
                filter.createdAt.$gte > filter.createdAt.$lte
            ) {
                return res.status(400).json({
                    message: 'Start date cannot be after end date'
                })
            }
        }

        const activities = await ActivityLog.find(filter)
            .sort({ createdAt: -1 })

        res.status(200).json({
            count: activities.length,
            activities
        })

    } catch (error) {
        next(error)
    }
}
