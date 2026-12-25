import mongoose from 'mongoose'

const topicScoreSchema = new mongoose.Schema(
    {
        topic: {
            type: String,
            required: true,
            trim: true
        },

        score: {
            type: Number,
            required: true,
            min: 0,
            validate: Number.isInteger
        },

        total: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isInteger
        },

        accuracy: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        }
    },
    {
        _id: false
    }
)

const aptitudeAttemptSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },

        score: {
            type: Number,
            required: true,
            min: 0,
            validate: Number.isInteger
        },

        total: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isInteger
        },

        topicScores: {
            type: [topicScoreSchema],
            default: []
        },

        takenAt: {
            type: Date,
            default: Date.now,
            required: true
        }
    },
    {
        timestamps: true
    }
)

aptitudeAttemptSchema.pre('validate', function () {
    if (this.score > this.total) {
        this.invalidate(
            'score',
            'Score cannot be greater than total questions'
        )
    }

    for (const topic of this.topicScores) {
        if (topic.score > topic.total) {
            this.invalidate(
                'topicScores',
                'Topic score cannot be greater than topic total'
            )
            break
        }
    }
})

const AptitudeAttempt = mongoose.model(
    'AptitudeAttempt',
    aptitudeAttemptSchema
)

export default AptitudeAttempt