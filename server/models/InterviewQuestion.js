import mongoose from 'mongoose'

const interviewQuestionSchema = new mongoose.Schema({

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

    question: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },

    type: {
        type: String,
        enum: ['hr', 'technical'],
        required: true
    },

    sampleAnswer: {
        type: String,
        trim: true,
        default: '',
        maxlength: 10000
    }

}, { timestamps: true })

interviewQuestionSchema.index({
    userId: 1,
    companyId: 1
})

const InterviewQuestion = mongoose.model(
    'InterviewQuestion',
    interviewQuestionSchema
)

export default InterviewQuestion