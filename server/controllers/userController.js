const User = require('../models/userModel')
const Submission = require('../models/submissionModel')
const bcrypt = require('bcrypt')

exports.userPost = async (req, res) => {
    const { username, email, password } = req.body

    if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({
            error: 'Password must be at least 8 characters long'
        })
    }

    if (
        typeof username !== 'string' ||
        typeof email !== 'string' ||
        !username.trim() ||
        !email.trim()
    ) {
        return res.status(400).json({
            error: 'Valid username and email are required'
        })
    }

    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    const user = new User({
        username,
        email,
        passwordHash
    })

    const savedUser = await user.save()
    res.status(201).json(savedUser)
}

exports.getUserProfile = async (req, res) => {
    const username = req.params.username.toLowerCase()
    const user = await User.findOne({ username })

    if (!user) {
        return res.status(404).json({
            error: "User not found"
        })
    }

    res.json({
        username,
        createdAt: user.createdAt
    })
}

exports.getUserStats = async (req, res) => {
    const username = req.params.username.toLowerCase()
    const user = await User.findOne({ username })

    if (!user) {
        return res.status(404).json({
            error: "User not found"
        })
    }

    const totalSubmissions = await Submission.countDocuments({
        user: user.id
    })

    const acceptedSubmissions = await Submission.countDocuments({
        user: user.id,
        status: 'Accepted'
    })

    const acceptanceRate = totalSubmissions === 0
        ? 0
        : (acceptedSubmissions / totalSubmissions) * 100

    const roundedRate = Number(acceptanceRate.toFixed(2))

    const submissions = await Submission.find({
        user: user.id,
        status: 'Accepted'
    }).populate('problem', 'difficulty')

    const solvedProblem = new Map()

    for (const submission of submissions) {
        const problem = submission.problem
        if (!problem) continue
        solvedProblem.set(problem.id, problem.difficulty)
    }

    const totalSolved = solvedProblem.size

    let easySolved = 0
    let mediumSolved = 0
    let hardSolved = 0
    for (const [ id, difficulty ] of solvedProblem) {
        if (difficulty === 'Easy') {
            easySolved++
        } else if (difficulty === 'Medium') {
            mediumSolved++
        } else {
            hardSolved++
        }
    }

    //kasyap is great
    res.json({
        totalSubmissions,
        acceptedSubmissions,
        acceptanceRate: roundedRate,
        problemsSolved: {
            total: totalSolved,
            easy: easySolved,
            medium: mediumSolved,
            hard: hardSolved
        }
    })
}