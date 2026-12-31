
import mongoose from 'mongoose'

const stickyNoteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    recordId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true
    },
    text: {
        type: String,
        trim: true,
        default: '',
        maxlength: 2000
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
})

stickyNoteSchema.index(
    { userId: 1, recordId: 1 },
    { unique: true }
)

const StickyNote = mongoose.model('StickyNote', stickyNoteSchema)

export default StickyNote
