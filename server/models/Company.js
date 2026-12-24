
import mongoose from 'mongoose'

const companyTopicSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    weight: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    }
}, { _id: false })

const companySchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    role: {
        type: String,
        required: true,
        trim: true
    },

    rounds: {
        type: [String],
        default: []
    },

    topics: {
        type: [companyTopicSchema],
        default: []
    },

    resumeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resume',
        default: null
    },

    applyBy: {
        type: Date
    },

    status: {
        type: String,
        enum: ['preparing', 'applied', 'interview', 'selected', 'rejected'],
        default: 'preparing',
        required: true
    }

}, { timestamps: true })

const Company = mongoose.model('Company', companySchema)

export default Company
