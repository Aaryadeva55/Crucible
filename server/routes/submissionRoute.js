const submissionRouter = require('express').Router()
const { getSubmission, getUserSubmissions } = require('../controllers/submissionController')
const tokenExtractor = require('../middleware/tokenExtractor')
const userExtractor = require('../middleware/userExtractor')

submissionRouter.get('/:id', tokenExtractor, userExtractor, getSubmission)
submissionRouter.get('/', tokenExtractor, userExtractor, getUserSubmissions)

module.exports = submissionRouter