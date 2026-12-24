import mongoose from 'mongoose'

const answerSchema = new mongoose.Schema({

    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'InterviewQuestion',
        required: true
    },

    answer: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20000
    },

    seconds: {
        type: Number,
        required: true,
        min: 0,
        max: 86400
    },

    selfRating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    }

}, { _id: false })

const mockSessionSchema = new mongoose.Schema({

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

    answers: {
        type: [answerSchema],
        required: true,
        validate: {
            validator: answers => answers.length > 0,
            message: 'At least one answer is required'
        }
    }

}, { timestamps: true })

mockSessionSchema.index({
    userId: 1,
    createdAt: -1
})

const MockSession = mongoose.model(
    'MockSession',
    mockSessionSchema
)

export default MockSession