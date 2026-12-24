import express from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import crypto from 'crypto'

import {
    getResumes,
    uploadResume,
    deleteResume,
    getResumeFile,
    getResumeStats
} from '../controllers/resumeController.js'

import auth from '../middleware/auth.js'

const router = express.Router()

// Configure local resume storage
const uploadDirectory = path.resolve(
    process.env.RESUME_UPLOAD_DIR || 'uploads/resumes'
)

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true })
}

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDirectory)
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase()
        cb(null, `${crypto.randomUUID()}${extension}`)
    }

})

// Allow only PDF, DOC and DOCX
const fileFilter = (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.doc', '.docx']

    const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    const extension = path.extname(file.originalname).toLowerCase()

    if (
        allowedExtensions.includes(extension) &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        cb(null, true)
    } else {
        cb(new Error('Only PDF, DOC and DOCX files are allowed'))
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: Number(process.env.MAX_RESUME_SIZE_MB || 5) * 1024 * 1024
    }
})

// Protect all resume routes
router.use(auth)

// Get all resumes
router.get('/', getResumes)

// Get resume statistics
router.get('/stats', getResumeStats)

// Download resume file
router.get('/:id/file', getResumeFile)

// Upload a resume
router.post('/', upload.single('file'), uploadResume)

// Delete a resume
router.delete('/:id', deleteResume)

export default router