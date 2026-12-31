
import mongoose from 'mongoose'

const formDraftSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    formName: {
        type: String,
        required: true,
        trim: true
    },

    data: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
        default: {}
    },

    savedAt: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true })

// One draft per user for each form
formDraftSchema.index(
    {
        userId: 1,
        formName: 1
    },
    {
        unique: true
    }
)

const FormDraft = mongoose.model('FormDraft', formDraftSchema)

export default FormDraft
