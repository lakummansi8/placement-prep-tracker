import mongoose from 'mongoose'

const prepGroupSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 50
        },

        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }
        ],

        weeklyGoal: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: 'Weekly goal must be a whole number'
            }
        }
    },
    {
        timestamps: true
    }
)

const PrepGroup = mongoose.model('PrepGroup', prepGroupSchema)

export default PrepGroup