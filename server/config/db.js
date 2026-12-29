const mongoose = require('mongoose')
const logger = require('../utils/logger')

const connectDB = async (uri) => {
    logger.info('connecting to MongoDB...')
    await mongoose.connect(uri, { family: 4 })
    logger.info('connected to MongoDB')
}

module.exports = connectDB