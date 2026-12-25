import mongoose from 'mongoose'

const aptitudeQSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },

        topic: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        question: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        options: {
            type: [String],
            required: true,
            validate: {
                validator: function (options) {
                    return (
                        options.length >= 2 &&
                        options.length <= 6 &&
                        options.every(option =>
                            typeof option === 'string' &&
                            option.trim().length > 0
                        )
                    )
                },
                message: 'Provide between 2 and 6 valid options'
            }
        },

        answer: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
)

aptitudeQSchema.pre('validate', function () {
    if (this.answer && this.options?.length) {
        const validAnswer = this.options.some(
            option => option.trim() === this.answer.trim()
        )

        if (!validAnswer) {
            this.invalidate(
                'answer',
                'Correct answer must match one of the provided options'
            )
        }
    }
})

const AptitudeQ = mongoose.model('AptitudeQ', aptitudeQSchema)

export default AptitudeQ