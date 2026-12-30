
import mongoose from 'mongoose'

const speakPracticeSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true
    },

    seconds: {
        type: Number,
        required: true,
        min: 0,
        max: 180
    },

    clearSteps: {
        type: Boolean,
        required: true
    },

    gaveExample: {
        type: Boolean,
        required: true
    },

    stars: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    transcript: {
        type: String,
        trim: true,
        required: true,
        maxlength: 15000
    },

    aiFeedback: {
        type: String,
        trim: true,
        default: ''
    }

}, { timestamps: true })

speakPracticeSchema.index({ userId: 1, questionId: 1 })

const SpeakPractice = mongoose.model(
    'SpeakPractice',
    speakPracticeSchema
)

export default SpeakPractice
