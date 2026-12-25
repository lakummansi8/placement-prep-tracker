import mongoose from 'mongoose'

const roundSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    date: {
        type: Date,
        required: true
    },

    result: {
        type: String,
        enum: ['pending', 'passed', 'failed'],
        default: 'pending'
    }
})

const applicationSchema = new mongoose.Schema({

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

    rounds: {
        type: [roundSchema],
        default: []
    },

    status: {
        type: String,
        enum: ['in progress', 'selected', 'rejected'],
        default: 'in progress',
        required: true
    }

}, { timestamps: true })

const Application = mongoose.model('Application', applicationSchema)

export default Application