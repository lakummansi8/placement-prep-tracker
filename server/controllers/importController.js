
import { parse } from 'csv-parse/sync'
import Question from '../models/Question.js'

const addDays = (date, days) => {
    const result = new Date(date)
    result.setDate(result.getDate() + days)
    return result
}

export const importQuestions = async (req, res, next) => {
    try {
        const csvText = req.file
            ? req.file.buffer.toString('utf8')
            : req.body.csv

        const platform =
            typeof req.body.platform === 'string'
                ? req.body.platform.trim().toLowerCase()
                : ''

        if (!platform) {
            return res.status(400).json({
                message: 'Platform is required'
            })
        }

        if (typeof csvText !== 'string' || !csvText.trim()) {
            return res.status(400).json({
                message: 'Please upload a CSV file or paste CSV data'
            })
        }

        let rows

        try {
            rows = parse(csvText, {
                columns: true,
                skip_empty_lines: true,
                trim: true,
                bom: true
            })
        } catch (error) {
            return res.status(400).json({
                message: 'Invalid CSV format',
                details: error.message
            })
        }

        if (!rows.length) {
            return res.status(400).json({
                message: 'CSV contains no question records'
            })
        }

        if (rows.length > 1000) {
            return res.status(400).json({
                message: 'Maximum 1000 questions can be imported at once'
            })
        }

        const validQuestions = []
        const invalidRows = []
        const duplicateRows = []
        const seenIds = new Set()

        rows.forEach((row, index) => {
            const rowNumber = index + 2

            const title = row.title?.trim()
            const externalId = row.externalId?.trim()
            const topic = row.topic?.trim()
            const difficulty = row.difficulty?.trim().toLowerCase()
            const link = row.link?.trim() || ''
            const notes = row.notes?.trim() || ''

            if (!title || !externalId || !topic || !difficulty) {
                invalidRows.push({
                    row: rowNumber,
                    title: title || '',
                    reason: 'Title, externalId, topic and difficulty are required'
                })
                return
            }

            if (!['easy', 'medium', 'hard'].includes(difficulty)) {
                invalidRows.push({
                    row: rowNumber,
                    title,
                    reason: 'Difficulty must be easy, medium or hard'
                })
                return
            }

            if (link && !/^https?:\/\/\S+$/i.test(link)) {
                invalidRows.push({
                    row: rowNumber,
                    title,
                    reason: 'Invalid question link'
                })
                return
            }

            const date = row.solvedOn
                ? new Date(row.solvedOn)
                : new Date()

            if (isNaN(date.getTime())) {
                invalidRows.push({
                    row: rowNumber,
                    title,
                    reason: 'Invalid solvedOn date'
                })
                return
            }

            const duplicateKey = `${platform}:${externalId}`

            if (seenIds.has(duplicateKey)) {
                duplicateRows.push({
                    row: rowNumber,
                    title,
                    externalId,
                    reason: 'Duplicate inside uploaded CSV'
                })
                return
            }

            seenIds.add(duplicateKey)

            validQuestions.push({
                rowNumber,
                data: {
                    userId: req.user.id,
                    title,
                    link,
                    topic,
                    difficulty,
                    solvedOn: date,
                    notes,
                    platform,
                    externalId,
                    revisions: [],
                    nextRevision: addDays(date, 3)
                }
            })
        })

        const externalIds = validQuestions.map(
            item => item.data.externalId
        )

        const existingQuestions = await Question.find({
            userId: req.user.id,
            platform,
            externalId: { $in: externalIds }
        }).select('externalId title').lean()

        const existingIds = new Set(
            existingQuestions.map(question => question.externalId)
        )

        const questionsToInsert = []

        validQuestions.forEach(item => {
            if (existingIds.has(item.data.externalId)) {
                duplicateRows.push({
                    row: item.rowNumber,
                    title: item.data.title,
                    externalId: item.data.externalId,
                    reason: 'Question already exists in your tracker'
                })
            } else {
                questionsToInsert.push(item)
            }
        })

        let importedQuestions = []

        if (questionsToInsert.length) {
            try {
                importedQuestions = await Question.insertMany(
                    questionsToInsert.map(item => item.data),
                    { ordered: false }
                )
            } catch (error) {
                if (error.code !== 11000 && !error.writeErrors) {
                    throw error
                }

                const failedIndexes = new Set(
                    (error.writeErrors || []).map(item => item.index)
                )

                questionsToInsert.forEach((item, index) => {
                    if (failedIndexes.has(index)) {
                        duplicateRows.push({
                            row: item.rowNumber,
                            title: item.data.title,
                            externalId: item.data.externalId,
                            reason: 'Question already exists'
                        })
                    }
                })

                importedQuestions = error.insertedDocs || []
            }
        }

        return res.status(200).json({
            message: 'Question import completed',
            summary: {
                totalRows: rows.length,
                imported: importedQuestions.length,
                duplicates: duplicateRows.length,
                invalid: invalidRows.length
            },
            importedQuestions,
            duplicates: duplicateRows,
            invalidRows
        })

    } catch (error) {
        next(error)
    }
}
