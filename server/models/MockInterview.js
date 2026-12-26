
import mongoose from 'mongoose'

const qaSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    answer: {
        type: String,
        default: ''
    },
    score: {
        type: Number,
        min: 0,
        max: 10,
        default: 0
    },
    improve: {
        type: String,
        default: ''
    }
})

const mockInterviewSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    round: {
        type: String,
        required: true,
        trim: true
    },
    qa: {
        type: [qaSchema],
        default: []
    }
}, { timestamps: true })

const MockInterview = mongoose.model('MockInterview', mockInterviewSchema)

export default MockInterview
