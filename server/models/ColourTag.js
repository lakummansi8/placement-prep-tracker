
import mongoose from 'mongoose'

const colourTagSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 40
    },

    colour: {
        type: String,
        required: true,
        match: /^#[0-9A-Fa-f]{6}$/
    }

}, { timestamps: true })

// Prevent the same user from creating duplicate tag names,
// ignoring differences in uppercase/lowercase.
colourTagSchema.index(
    { userId: 1, name: 1 },
    {
        unique: true,
        collation: { locale: 'en', strength: 2 }
    }
)

const ColourTag = mongoose.model('ColourTag', colourTagSchema)

export default ColourTag
