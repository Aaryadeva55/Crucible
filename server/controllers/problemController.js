const Problem = require('../models/problemModel')
const Submission = require('../models/submissionModel')
const submissionQueue = require('../queues/submissionQueue')
const logger = require('../utils/logger')
const TestCase = require('../models/testCaseModel')

exports.problemPost = async (req, res) => {
    const body = req.body
    const user = req.user

    const problem = new Problem({
        title: body.title,
        difficulty: body.difficulty,
        statement: body.statement,
        constraints: body.constraints,
        examples: body.examples,
        tags: body.tags,
        createdBy: user.id
    })

    const savedProblem = await problem.save()

    res.status(201).json(savedProblem)
}

exports.problemGetAll = async (req, res) => {
    const problems = await Problem.find({ isPublished: true }).populate('createdBy', { username: 1 })

    res.json(problems)
}

exports.problemGetMine = async (req, res) => {
    const problems = await Problem.find({ createdBy: req.user.id })
        .sort({ createdAt: -1 })
        .populate('createdBy', { username: 1 })

    res.json(problems)
}

exports.problemGetOne = async (req, res) => {
    const problem = await Problem.findOne({ slug: req.params.slug }).populate('createdBy', { username: 1 })

    if (!problem) {
        return res.status(404).json({
            error: 'Problem not found'
        })
    }

    if (!problem.isPublished) {
        const isCreator = req.user && problem.createdBy && problem.createdBy.id === req.user.id
        const isAdmin = req.user && req.user.role === 'admin'

        if (!isCreator && !isAdmin) {
            return res.status(404).json({
                error: 'Problem not found'
            })
        }
    }

    res.json(problem)
}

exports.problemPatch = async (req, res) => {
    let problem = await Problem.findOne({ slug: req.params.slug })

    if (!problem) {
        return res.status(404).json({
            error: 'Problem not found'
        })
    }

    if (problem.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ 
            error: 'Forbidden'
        })
    }

    if (problem.isPublished) {
        return res.status(403).json({
            error: 'Published problems cannot be modified'
        })
    }

    const {
        title,
        difficulty,
        statement,
        constraints,
        examples,
        tags
    } = req.body

    const updates = {
        title,
        difficulty,
        statement,
        constraints,
        examples,
        tags
    }

    for (const [key, value] of Object.entries(updates)) {
        if (value !== undefined) {
            problem[key] = value
        }
    }

    const updatedProblem = await problem.save()
    res.status(200).json(updatedProblem)
    
}

exports.problemDelete = async (req, res) => {
    const problem = await Problem.findOne({ slug: req.params.slug })

    if (!problem) {
        return res.status(404).json({
            error: 'Problem not found'
        })
    }

    if (problem.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ 
            error: 'Forbidden'
        })
    }

    if (problem.isPublished) {
        return res.status(403).json({
            error: 'Published problems cannot be modified'
        })
    }

    await problem.deleteOne()
    res.status(204).end()
}

exports.problemPublish = async (req, res) => {
    const problem = await Problem.findOne({ slug: req.params.slug })

    if (!problem) {
        return res.status(404).json({
            error: 'Problem not found'
        })
    }

    const hasTestCases = await TestCase.exists({
        problem: problem.id
    })

    if (!hasTestCases) {
        return res.status(409).json({
            error: 'Cannot publish a problem without test cases'
        })
    }

    problem.isPublished = true

    const updatedProblem = await problem.save()

    res.status(200).json(updatedProblem)
}

exports.problemUnpublish = async (req, res) => {
    const problem = await Problem.findOne({ slug: req.params.slug })

    if (!problem) {
        return res.status(404).json({
            error: 'Problem not found'
        })
    }

    problem.isPublished = false

    const updatedProblem = await problem.save()
    
    res.status(200).json(updatedProblem)
}

exports.problemSubmit = async (req, res) => {
    const problem = await Problem.findOne({ slug: req.params.slug })
    const body = req.body

    if (!problem) {
        return res.status(404).json({
            error: 'Problem not found'
        })
    }

    if (!problem.isPublished) {
        return res.status(403).json({
            error: 'Cannot make a submission for an unpublished problem'
        })
    }

    if (typeof body.code !== 'string' || !body.code.trim()) {
        return res.status(400).json({
            error: 'Code is required and cannot be empty'
        })
    }

    if (Buffer.byteLength(body.code, 'utf8') > 100 * 1024) {
        return res.status(413).json({
            error: 'Code exceeds the 100 KB limit'
        })
    }

    const submission = new Submission({
        user: req.user.id,
        problem: problem.id,
        language: body.language,
        code: body.code
    })

    const savedSubmission = await submission.save()

    try {
        await submissionQueue.add('process-submission', {
            submissionId: savedSubmission.id
        })
    } catch (error) {
        logger.error(`Failed to queue submission ${savedSubmission.id}: ${error.message}`)

        return res.status(503).json({
            error: 'Submission saved but could not be queued. Please retry later.',
            submissionId: savedSubmission.id
        })
    }

    res.status(201).json(savedSubmission)
}