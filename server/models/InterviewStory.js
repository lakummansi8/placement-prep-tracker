
import mongoose from 'mongoose'

const interviewStorySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        anonymous: {
            type: Boolean,
            default: false
        },

        company: {
            type: String,
            required: true,
            trim: true
        },

        role: {
            type: String,
            required: true,
            trim: true
        },

        rounds: [
            {
                name: {
                    type: String,
                    required: true,
                    trim: true
                },

                asked: {
                    type: [String],
                    required: true
                }
            }
        ],

        result: {
            type: String,
            required: true,
            trim: true
        },

        helpful: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }
        ]
    },
    {
        timestamps: true
    }
)

const InterviewStory = mongoose.model(
    'InterviewStory',
    interviewStorySchema
)

export default InterviewStory
