
import mongoose from 'mongoose'

const skillNodeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    topic: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    needs: {
        type: [String],
        default: []
    },

    targetCount: {
        type: Number,
        required: true,
        default: 5,
        min: 1,
        max: 1000
    }
}, {
    timestamps: true
})

// Each user can have their own topic names.
skillNodeSchema.index(
    { userId: 1, topic: 1 },
    { unique: true }
)

const SkillNode = mongoose.model('SkillNode', skillNodeSchema)

export default SkillNode
