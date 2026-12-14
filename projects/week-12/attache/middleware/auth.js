const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const User = require('../models/User.js')

// Verifies the Bearer token. The token holds only the user's id; isAdmin and isDemo are
// re-read from the database on every request, so changes apply at once and the tokens of
// deleted users stop working.
const requireAuth = async (req, res, next) => {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ errMsg: 'Please log in.' })
    try {
        const payload = jwt.verify(header.slice(7), process.env.SECRET)
        const user = await User.findById(payload._id).select('isAdmin isDemo').lean()
        if (!user) return res.status(401).json({ errMsg: 'Please log in.' })
        req.user = { _id: String(user._id), isAdmin: user.isAdmin === true, isDemo: user.isDemo === true }
        next()
    } catch {
        return res.status(401).json({ errMsg: 'Your login has expired. Please log in again.' })
    }
}

const requireAdmin = (req, res, next) => {
    if (!req.user?.isAdmin) return res.status(403).json({ errMsg: 'Forbidden' })
    next()
}

// The demo account can look at everything it owns but change nothing.
const blockDemoWrites = (req, res, next) => {
    if (req.user?.isDemo && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return res.status(403).json({ errMsg: 'This demo is read-only.', demo: true })
    }
    next()
}

// True when the logged-in user owns the record, or is an admin.
const canAccess = (req, ownerId) => req.user.isAdmin || String(ownerId) === req.user._id

// Rejects malformed ids with a 404 instead of a CastError 500.
const validId = (req, res, next, id) => {
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ errMsg: 'Not found.' })
    next()
}

const signToken = user => jwt.sign({ _id: String(user._id) }, process.env.SECRET, { expiresIn: '7d' })

module.exports = { requireAuth, requireAdmin, blockDemoWrites, canAccess, validId, signToken }
