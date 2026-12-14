// Read-only routes for the public portfolio site. No login needed; private fields
// (password, isAdmin, isDemo) are never sent.
const express = require('express')
const User = require('../models/User.js')
const Category = require('../models/Category.js')
const PortfolioItem = require('../models/PortfolioItem.js')

const publicRouter = express.Router()

const PUBLIC_USER_FIELDS = 'username firstName lastName aboutMe imgUrl email address phone'
const PUBLIC_ITEM_FIELDS = 'userId categoryId title imgUrl imgTitle description link isFeatured'

// Everything one portfolio site needs: the owner's public profile, categories and items
publicRouter.get('/portfolio/:username', async (req, res, next) => {
    try {
        const username = String(req.params.username).toLowerCase()
        if (!/^[a-z0-9][a-z0-9_-]{0,29}$/.test(username)) return res.status(404).json({ errMsg: 'Portfolio not found.' })
        const user = await User.findOne({ username }).select(PUBLIC_USER_FIELDS).lean()
        if (!user) return res.status(404).json({ errMsg: 'Portfolio not found.' })
        const [categories, items] = await Promise.all([
            Category.find({ userId: user._id }).select('userId title description').lean(),
            PortfolioItem.find({ userId: user._id }).select(PUBLIC_ITEM_FIELDS).lean()
        ])
        res.json({ user, categories, items })
    } catch (err) { next(err) }
})

module.exports = publicRouter
