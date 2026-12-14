const express = require('express')
const { rateLimit } = require('express-rate-limit')
const User = require('../models/User.js')
const { validate } = require('./validation.js')
const { signToken } = require('../middleware/auth.js')

const authRouter = express.Router()

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { errMsg: 'Too many attempts. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test'
})

const signupEnabled = () => process.env.ALLOW_SIGNUP === 'true'
const demoUsername = () => (process.env.DEMO_USERNAME || '').toLowerCase()

// What the login page should offer
authRouter.get('/config', (req, res) => {
    res.json({ signupEnabled: signupEnabled(), demoEnabled: Boolean(demoUsername()) })
})

authRouter.post('/signup', authLimiter, (req, res, next) => {
    if (!signupEnabled()) return res.status(403).json({ errMsg: 'Signup is turned off for this demo.' })
    next()
}, validate('signup'), async (req, res, next) => {
    try {
        if (await User.exists({ username: req.body.username })) {
            return res.status(409).json({ errMsg: 'That username already exists!' })
        }
        const user = await new User({ username: req.body.username, password: req.body.password }).save()
        return res.status(201).json({ user: user.withoutPassword(), token: signToken(user) })
    } catch (err) {
        if (err.code === 11000) return res.status(409).json({ errMsg: 'That username already exists!' })
        next(err)
    }
})

authRouter.post('/login', authLimiter, validate('login'), async (req, res, next) => {
    try {
        const user = await User.findOne({ username: req.body.username })
        if (!user || user.isDemo || !(await user.checkPassword(req.body.password))) {
            return res.status(401).json({ errMsg: 'Username or password are incorrect' })
        }
        return res.json({ user: user.withoutPassword(), token: signToken(user) })
    } catch (err) {
        next(err)
    }
})

// "Try the demo": logs in as the read-only demo account named by DEMO_USERNAME.
authRouter.post('/demo', authLimiter, async (req, res, next) => {
    try {
        const username = demoUsername()
        const user = username && await User.findOne({ username, isDemo: true })
        if (!user) return res.status(404).json({ errMsg: 'The demo is not available.' })
        return res.json({ user: user.withoutPassword(), token: signToken(user) })
    } catch (err) {
        next(err)
    }
})

module.exports = authRouter
