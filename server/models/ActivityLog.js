
import mongoose from 'mongoose'

const activityLogSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    action: {
        type: String,
        required: true,
        trim: true
    },

    entity: {
        type: String,
        required: true,
        trim: true
    },

    entityId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    before: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },

    after: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

})

activityLogSchema.index({ userId: 1, createdAt: -1 })

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema)

export default ActivityLog
