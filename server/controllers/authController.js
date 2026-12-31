
import User from '../models/User.js'
import jwt from 'jsonwebtoken'

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    })
}

// Register User
export const register = async (req, res, next) => {
    try {
        let { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please provide all fields'
            })
        }

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid input data'
            })
        }

        name = name.trim()
        email = email.trim().toLowerCase()

        if (!name || !email) {
            return res.status(400).json({
                message: 'Name and email cannot be empty'
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters'
            })
        }

        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists'
            })
        }

        const user = await User.create({
            name,
            email,
            password
        })

        const token = generateToken(user._id)

        res.status(201).json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                tourDone: user.tourDone
            }
        })
    } catch (error) {
        next(error)
    }
}

// Login User
export const login = async (req, res, next) => {
    try {
        let { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide email and password'
            })
        }

        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid input data'
            })
        }

        email = email.trim().toLowerCase()

        if (!email) {
            return res.status(400).json({
                message: 'Please provide a valid email'
            })
        }

        const user = await User.findOne({ email })

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        if (user.lockUntil && user.lockUntil > new Date()) {
            return res.status(423).json({
                message: 'Try again in 15 minutes'
            })
        }

        if (user.lockUntil && user.lockUntil <= new Date()) {
            user.failedLogins = 0
            user.lockUntil = null
            await user.save()
        }

        const isMatch = await user.matchPassword(password)

        if (!isMatch) {
            user.failedLogins += 1

            if (user.failedLogins >= 5) {
                user.lockUntil = new Date(Date.now() + 15 * 60 * 1000)
            }

            await user.save()

            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        user.failedLogins = 0
        user.lockUntil = null
        await user.save()

        const token = generateToken(user._id)

        res.status(200).json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                tourDone: user.tourDone
            }
        })
    } catch (error) {
        next(error)
    }
}

// Get Logged-in User
export const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password')

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json({
            user
        })
    } catch (error) {
        next(error)
    }
}

// Mark Welcome Tour as Completed
export const updateTourDone = async (req, res, next) => {
    try {
        if (
            !req.body ||
            Object.keys(req.body).length !== 1 ||
            req.body.tourDone !== true
        ) {
            return res.status(400).json({
                message: 'Invalid tour completion data'
            })
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: { tourDone: true } },
            { new: true, runValidators: true }
        ).select('-password')

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json({
            message: 'Welcome tour completed successfully',
            tourDone: user.tourDone
        })
    } catch (error) {
        next(error)
    }
}
