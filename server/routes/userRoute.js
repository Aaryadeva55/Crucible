const userRouter = require('express').Router()
const { userPost, userGet, getUserProfile, getUserStats } = require('../controllers/userController')
const tokenExtractor = require('../middleware/tokenExtractor')
const userExtractor = require('../middleware/userExtractor')

userRouter.get('/', userGet)
userRouter.post('/', userPost)
userRouter.get('/:username/stats', getUserStats)
userRouter.get('/:username', getUserProfile)

module.exports = userRouter