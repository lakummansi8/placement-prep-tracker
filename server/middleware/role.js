
const allowRoles = (...roles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                message: 'Not authorized'
            })
        }

        // Check resource ownership if a resource is loaded
        if (
            req.resource &&
            req.resource.userId &&
            req.resource.userId.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: 'You are not the owner of this resource'
            })
        }

        // Check allowed roles
        if (!req.user.role || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Access forbidden'
            })
        }

        next()
    }
}

export default allowRoles
