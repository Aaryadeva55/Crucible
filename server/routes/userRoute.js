const userRouter = require('express').Router()
const { userPost, getUserProfile, getUserStats } = require('../controllers/userController')

userRouter.post('/', userPost)
userRouter.get('/:username/stats', getUserStats)
userRouter.get('/:username', getUserProfile)

module.exports = userRouter