
import mongoose from 'mongoose'

const lessonCardSchema = new mongoose.Schema({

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

    reason: {
        type: String,
        required: true,
        trim: true
    },

    nextStep: {
        type: String,
        required: true,
        trim: true
    },

    done: {
        type: Boolean,
        default: false
    }

}, { timestamps: true })

const LessonCard = mongoose.model('LessonCard', lessonCardSchema)

export default LessonCard
