const { Worker } = require('bullmq')
const config = require('../config/config')
const logger = require('../utils/logger')
const connectDB = require('../config/db')
const createSubmissionProcessor = require('./submissionProcessor')

const connectionOptions = {
    host: 'localhost',
    port: 6379
}

const startWorker = async () => {
    try {
        await connectDB(config.MONGODB_URI)
        logger.info('Worker connected to MongoDB')

        const submissionWorker = new Worker(
            'submissionQueue',
            createSubmissionProcessor(),
            { connection: connectionOptions }
        )

        return submissionWorker
    } catch (error) {
        logger.error('Failed to start worker', error)
        process.exit(1)
    }
}

startWorker()