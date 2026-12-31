
import mongoose from 'mongoose'

const tagLinkSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    tagId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ColourTag',
        required: true
    },

    recordId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true
    }

}, { timestamps: true })

// Prevent duplicate assignments of the same tag to the same question.
tagLinkSchema.index(
    { userId: 1, tagId: 1, recordId: 1 },
    { unique: true }
)

// Make it easier to find all tags assigned to a question.
tagLinkSchema.index({ userId: 1, recordId: 1 })

const TagLink = mongoose.model('TagLink', tagLinkSchema)

export default TagLink
