
import InterviewStory from '../models/InterviewStory.js'

// GET all stories (optional company filter)
export const getStories = async (req, res, next) => {
    try {
        const filter = {}

        if (req.query.company?.trim()) {
            filter.company = {
                $regex: req.query.company.trim(),
                $options: 'i'
            }
        }

        const stories = await InterviewStory.find(filter)
            .sort({ createdAt: -1 })
            .populate('userId', 'name')

        const safeStories = stories.map(story => {
            const data = story.toObject()

            // Never expose writer identity for anonymous stories
            if (data.anonymous) {
                delete data.userId
            } else {
                data.writerName = data.userId?.name || 'Student'
                delete data.userId
            }

            return data
        })

        res.status(200).json(safeStories)
    } catch (error) {
        next(error)
    }
}

// POST a new interview story
export const createStory = async (req, res, next) => {
    try {
        const {
            anonymous,
            company,
            role,
            rounds,
            result
        } = req.body

        if (
            typeof company !== 'string' ||
            !company.trim() ||
            typeof role !== 'string' ||
            !role.trim() ||
            typeof result !== 'string' ||
            !result.trim()
        ) {
            return res.status(400).json({
                message: 'Company, role and result are required.'
            })
        }

        if (typeof anonymous !== 'boolean') {
            return res.status(400).json({
                message: 'Anonymous must be true or false.'
            })
        }

        if (!Array.isArray(rounds) || rounds.length === 0) {
            return res.status(400).json({
                message: 'At least one interview round is required.'
            })
        }

        const validRounds = rounds.every(round =>
            round &&
            typeof round.name === 'string' &&
            round.name.trim() &&
            Array.isArray(round.asked) &&
            round.asked.length > 0 &&
            round.asked.every(question =>
                typeof question === 'string' && question.trim()
            )
        )

        if (!validRounds) {
            return res.status(400).json({
                message: 'Each round needs a name and at least one valid question.'
            })
        }

        const story = await InterviewStory.create({
            userId: req.user._id,
            anonymous,
            company: company.trim(),
            role: role.trim(),
            rounds: rounds.map(round => ({
                name: round.name.trim(),
                asked: round.asked.map(question => question.trim())
            })),
            result: result.trim()
        })

        const response = story.toObject()

        if (anonymous) {
            delete response.userId
        } else {
            response.writerName = req.user.name || 'Student'
            delete response.userId
        }

        res.status(201).json({
            message: 'Interview story shared successfully.',
            story: response
        })
    } catch (error) {
        next(error)
    }
}

// POST helpful (one helpful mark per user)
export const markStoryHelpful = async (req, res, next) => {
    try {
        const story = await InterviewStory.findByIdAndUpdate(
            req.params.id,
            {
                $addToSet: {
                    helpful: req.user._id
                }
            },
            {
                new: true,
                runValidators: true
            }
        )

        if (!story) {
            return res.status(404).json({
                message: 'Interview story not found.'
            })
        }

        res.status(200).json({
            message: 'Story marked as helpful.',
            helpfulCount: story.helpful.length,
            alreadyHelpful: story.helpful.some(
                id => id.toString() === req.user._id.toString()
            )
        })
    } catch (error) {
        next(error)
    }
}
