
import Company from '../models/Company.js'

// Get All Companies
export const getCompanies = async (req, res) => {
    try {
        const companies = await Company.find({
            userId: req.user.id
        })

        res.status(200).json(companies)
    }
    catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// Create Company
export const createCompany = async (req, res) => {
    try {
        const { name, role, rounds, applyBy, status } = req.body

        if (!name?.trim() || !role?.trim()) {
            return res.status(400).json({
                message: 'Company name and role are required'
            })
        }

        if (rounds && (!Array.isArray(rounds) || !rounds.every(r => typeof r === 'string'))) {
            return res.status(400).json({
                message: 'Rounds must be an array of strings'
            })
        }

        const allowedStatus = ['preparing', 'applied', 'interview', 'selected', 'rejected']

        if (status && !allowedStatus.includes(status)) {
            return res.status(400).json({
                message: 'Invalid company status'
            })
        }

        if (applyBy && isNaN(Date.parse(applyBy))) {
            return res.status(400).json({
                message: 'Invalid application date'
            })
        }

        const company = await Company.create({
            userId: req.user.id,
            name,
            role,
            rounds,
            applyBy,
            status
        })

        res.status(201).json({
            message: 'Company added successfully',
            company
        })
    }
    catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// Update Company
export const updateCompany = async (req, res) => {
    try {
        const company = await Company.findOne({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        const { name, role, rounds, applyBy, status } = req.body

        if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
            return res.status(400).json({
                message: 'Invalid company name'
            })
        }

        if (role !== undefined && (typeof role !== 'string' || !role.trim())) {
            return res.status(400).json({
                message: 'Invalid role'
            })
        }

        if (rounds !== undefined && (!Array.isArray(rounds) || !rounds.every(r => typeof r === 'string'))) {
            return res.status(400).json({
                message: 'Rounds must be an array of strings'
            })
        }

        const allowedStatus = ['preparing', 'applied', 'interview', 'selected', 'rejected']

        if (status !== undefined && !allowedStatus.includes(status)) {
            return res.status(400).json({
                message: 'Invalid company status'
            })
        }

        if (applyBy && isNaN(Date.parse(applyBy))) {
            return res.status(400).json({
                message: 'Invalid application date'
            })
        }

        company.name = name ?? company.name
        company.role = role ?? company.role
        company.rounds = rounds ?? company.rounds
        company.applyBy = applyBy === '' ? null : applyBy ?? company.applyBy
        company.status = status ?? company.status

        await company.save()

        res.status(200).json({
            message: 'Company updated successfully',
            company
        })
    }
    catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid company ID'
            })
        }

        res.status(500).json({ message: error.message })
    }
}

// Delete Company
export const deleteCompany = async (req, res) => {
    try {
        const company = await Company.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        })

        if (!company) {
            return res.status(404).json({
                message: 'Company not found'
            })
        }

        res.status(200).json({
            message: 'Company deleted successfully'
        })
    }
    catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid company ID'
            })
        }

        res.status(500).json({ message: error.message })
    }
}
