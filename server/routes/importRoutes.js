
import express from 'express'
import multer from 'multer'

import auth from '../middleware/auth.js'
import { importQuestions } from '../controllers/importController.js'

const router = express.Router()

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: (req, file, callback) => {
        const validExtension = file.originalname
            .toLowerCase()
            .endsWith('.csv')

        if (!validExtension) {
            return callback(new Error('Only CSV files are allowed'))
        }

        callback(null, true)
    }
})

const uploadCSV = (req, res, next) => {
    upload.single('file')(req, res, error => {
        if (error) {
            return res.status(400).json({
                message: error.code === 'LIMIT_FILE_SIZE'
                    ? 'CSV file must be 2 MB or smaller'
                    : error.message
            })
        }

        next()
    })
}

router.post(
    '/questions',
    auth,
    uploadCSV,
    importQuestions
)

export default router
