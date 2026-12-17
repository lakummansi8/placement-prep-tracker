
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

    notes: {
        type: String,
        trim: true
    },

    revisions: {
        type: [Date],
        default: []
    },

    nextRevision: {
        type: Date
    }

}, { timestamps: true })

const Question = mongoose.model('Question', questionSchema)

export default Question
