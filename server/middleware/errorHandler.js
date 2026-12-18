
const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode

    let message = err.message || 'Server Error'

    // Mongoose Validation Error
    if (err.name === 'ValidationError') {
        statusCode = 400
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(', ')
    }

    // Duplicate Key Error
    if (err.code === 11000) {
        statusCode = 400
        message = 'Duplicate field value entered'
    }
    
    // Invalid MongoDB ObjectId
    if (err.name === 'CastError') {
        statusCode = 400
        message = 'Invalid ID'
    }

    res.status(statusCode).json({
        message
    })
}

export default errorHandler
