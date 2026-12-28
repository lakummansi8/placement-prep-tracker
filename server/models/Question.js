
import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    link: {
        type: String,
        trim: true
    },

    topic: {
        type: String,
        required: true,
        trim: true
    },

    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        required: true
    },

    solvedOn: {
        type: Date,
        required: true
    },

    problemDescription: {
        type: String,
        trim: true,
        default: '',
        maxlength: 10000
    },

    notes: {
        type: String,
        trim: true
    },

    platform: {
        type: String,
        trim: true
    },

    externalId: {
        type: String,
        trim: true
    },

    revisions: {
        type: [Date],
        default: []
    },

    nextRevision: {
        type: Date
    },

    revisitOn: {
        type: Date,
        default: null
    },

    revisitStage: {
        type: String,
        enum: ['not-weak', 'first', 'second', 'completed'],
        default: 'not-weak'
    }

}, { timestamps: true })

questionSchema.index(
    {
        userId: 1,
        platform: 1,
        externalId: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            platform: { $type: 'string' },
            externalId: { $type: 'string' }
        }
    }
)

const Question = mongoose.model('Question', questionSchema)

export default Question
