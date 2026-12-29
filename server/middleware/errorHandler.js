const logger = require('../utils/logger')

const errorHandler = (error, req, res, next) => {
    logger.error(error.stack)

    if (res.headersSent) {
        return next(error)
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            error: 'Request body too large'
        })
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON'
        })
    }

    if (error.name === 'CastError') {
        return res.status(400).json({ 
            error: 'malformatted id' 
        })
    } else if (error.name === 'ValidationError') {
        return res.status(400).json({ 
            error: error.message 
        })
    } else if (
        error.name === 'MongoServerError' &&
        error.code === 11000
    ) {
        return res.status(409).json({
            error: 'Duplicate value. A record with this value already exists.'
        })
    } else if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ 
            error: 'Invalid token' 
        })
    } else if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ 
            error: 'Token expired' 
        })
    } else {
        return res.status(500).json({ 
            error: 'Internal server error' 
        })
    }

}

module.exports = errorHandler