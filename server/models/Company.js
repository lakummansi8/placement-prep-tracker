
import mongoose from 'mongoose'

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
