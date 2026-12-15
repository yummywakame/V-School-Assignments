const express = require('express')
const { rateLimit } = require('express-rate-limit')
const User = require('../models/User.js')
const Category = require('../models/Category.js')
const PortfolioItem = require('../models/PortfolioItem.js')
const { validate } = require('./validation.js')
const { requireAdmin, canAccess, validId } = require('../middleware/auth.js')

const userRouter = express.Router()
userRouter.param('_id', validId)

const passwordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { errMsg: 'Too many attempts. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test'
})

const SAFE_FIELDS = '-password -__v'

// Everyone, admins only
userRouter.get('/', requireAdmin, async (req, res, next) => {
    try {
        res.json(await User.find().select(SAFE_FIELDS).lean())
    } catch (err) { next(err) }
})

// Loads the user named in the URL, if the logged-in user may access it
const loadUser = async (req, res, next) => {
    try {
        if (!canAccess(req, req.params._id)) return res.status(403).json({ errMsg: 'Forbidden' })
        const user = await User.findById(req.params._id)
        if (!user) return res.status(404).json({ errMsg: 'Not found.' })
        req.target = user
        next()
    } catch (err) { next(err) }
}

userRouter.get('/:_id', loadUser, (req, res) => res.json(req.target.withoutPassword()))

// Only the profile fields in validation.js are accepted; username, password and isAdmin can't be set here.
userRouter.put('/:_id', loadUser, validate('userUpdate'), async (req, res, next) => {
    try {
        req.target.set(req.body)
        await req.target.save()
        res.json(req.target.withoutPassword())
    } catch (err) { next(err) }
})

// Password change: the owner only, with the current password. save() runs the hashing hook.
userRouter.put('/:_id/password', passwordLimiter, validate('passwordChange'), async (req, res, next) => {
    try {
        if (req.params._id !== req.user._id) return res.status(403).json({ errMsg: 'Forbidden' })
        const user = await User.findById(req.user._id)
        if (!(await user.checkPassword(req.body.currentPassword))) {
            // 400, not 401: the client treats 401 as an expired login
            return res.status(400).json({ errMsg: 'Your current password is incorrect.' })
        }
        user.password = req.body.newPassword
        await user.save()
        res.json({ success: true })
    } catch (err) { next(err) }
})

// Deleting a user also deletes their categories and portfolio items
userRouter.delete('/:_id', loadUser, async (req, res, next) => {
    try {
        const userId = req.target._id
        await PortfolioItem.deleteMany({ userId })
        await Category.deleteMany({ userId })
        await req.target.deleteOne()
        res.json({ success: true, _id: userId })
    } catch (err) { next(err) }
})

module.exports = userRouter
