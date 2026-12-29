const problemRouter = require('express').Router()
const { 
    problemPost, 
    problemGetAll,
    problemGetMine,
    problemGetOne,
    problemPatch,
    problemDelete,
    problemPublish,
    problemUnpublish,
    problemSubmit
} = require('../controllers/problemController')

const {
    createTestCase,
    getProblemTestCases,
} = require('../controllers/testCaseController')

const tokenExtractor = require('../middleware/tokenExtractor')
const userExtractor = require('../middleware/userExtractor')
const optionalUserExtractor = require('../middleware/optionalUserExtractor')
const adminOnly = require('../middleware/adminOnly')

problemRouter.get('/', problemGetAll)
problemRouter.get(
    '/mine',
    tokenExtractor,
    userExtractor,
    problemGetMine
)
problemRouter.get(
    '/:slug',
    tokenExtractor,
    optionalUserExtractor,
    problemGetOne
)

problemRouter.post(
    '/', 
    tokenExtractor, 
    userExtractor, 
    problemPost
)

problemRouter.patch(
    '/:slug', 
    tokenExtractor, 
    userExtractor, 
    problemPatch
)

problemRouter.delete(
    '/:slug', 
    tokenExtractor, 
    userExtractor, 
    problemDelete
)

problemRouter.patch(
    '/:slug/publish', 
    tokenExtractor, 
    userExtractor, 
    adminOnly, 
    problemPublish
)

problemRouter.patch(
    '/:slug/unpublish', 
    tokenExtractor, 
    userExtractor, 
    adminOnly, 
    problemUnpublish
)

problemRouter.post(
    '/:slug/submit', 
    tokenExtractor, 
    userExtractor, 
    problemSubmit
)

problemRouter.post(
    '/:problemId/testcases',
    tokenExtractor,
    userExtractor,
    createTestCase
)

problemRouter.get(
    '/:problemId/testcases',
    tokenExtractor,
    userExtractor,
    getProblemTestCases
)

module.exports = problemRouter