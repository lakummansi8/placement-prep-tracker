import mongoose from 'mongoose'

const starStorySchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },

    situation: {
        type: String,
        required: true,
        trim: true,
        maxlength: 5000
    },

    task: {
        type: String,
        required: true,
        trim: true,
        maxlength: 5000
    },

    action: {
        type: String,
        required: true,
        trim: true,
        maxlength: 5000
    },

    result: {
        type: String,
        required: true,
        trim: true,
        maxlength: 5000
    },

    questions: {
        type: [{
            type: String,
            trim: true,
            maxlength: 300
        }],
        default: []
    }

}, { timestamps: true })

const StarStory = mongoose.model('StarStory', starStorySchema)

export default StarStory