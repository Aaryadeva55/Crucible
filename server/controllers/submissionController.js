const Submission = require('../models/submissionModel')
const mongoose = require('mongoose')

exports.getSubmission = async (req, res) => {
    const submission = await Submission.findById(req.params.id)

    if (!submission) {
        return res.status(404).end()
    }

    if (submission.user.toString() !== req.user.id) {
        return res.status(403).json({
            error: 'Forbidden'
        })
    }

    res.json(submission)
}

exports.getUserSubmissions = async (req, res) => {
    const filter = {
        user: req.user.id
    }

    if (req.query.problem) {
        if (!mongoose.isValidObjectId(req.query.problem)) {
            return res.status(400).json({
                error: 'Invalid problem ID'
            })
        }

        filter.problem = req.query.problem
    }

    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 10)

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 50
    ) {
        return res.status(400).json({
            error: 'Invalid pagination parameters'
        })
    }
    const skip = (page - 1) * limit

    const sortOrder = req.query.sort === 'oldest' ? 1 : -1

    const totalSubmissions = await Submission.countDocuments(filter)
    const totalPages = Math.ceil(totalSubmissions / limit)

    const submissions = await Submission.find(filter)
        .sort({ 
            createdAt: sortOrder,
            _id : sortOrder
        })
        .skip(skip)
        .limit(limit)

    res.json({ 
        submissions,
        pagination : {
            currentPage: page,
            totalPages,
            totalSubmissions,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    })
}