const express = require('express')
const PortfolioItem = require('../models/PortfolioItem.js')
const Category = require('../models/Category.js')
const { validate } = require('./validation.js')
const { canAccess, validId } = require('../middleware/auth.js')

const portfolioItemRouter = express.Router()
portfolioItemRouter.param('_id', validId)
portfolioItemRouter.param('userid', validId)
portfolioItemRouter.param('categoryid', validId)

// The logged-in user's items
portfolioItemRouter.get('/', async (req, res, next) => {
    try {
        res.json(await PortfolioItem.find({ userId: req.user._id }).lean())
    } catch (err) { next(err) }
})

// One user's items (that user or an admin): /search?userid=...
portfolioItemRouter.get('/search', async (req, res, next) => {
    try {
        const userId = String(req.query.userid ?? '')
        if (!/^[a-f0-9]{24}$/i.test(userId)) return res.status(400).json({ errMsg: 'userid is required.' })
        if (!canAccess(req, userId)) return res.status(403).json({ errMsg: 'Forbidden' })
        res.json(await PortfolioItem.find({ userId }).lean())
    } catch (err) { next(err) }
})

const loadItem = async (req, res, next) => {
    try {
        const item = await PortfolioItem.findById(req.params._id)
        if (!item) return res.status(404).json({ errMsg: 'Not found.' })
        if (!canAccess(req, item.userId)) return res.status(403).json({ errMsg: 'Forbidden' })
        req.item = item
        next()
    } catch (err) { next(err) }
}

// The category must exist and belong to the item's owner
const checkCategory = async (categoryId, ownerId) => {
    const category = await Category.findById(categoryId).select('userId').lean()
    return category && String(category.userId) === String(ownerId)
}

portfolioItemRouter.get('/:_id', loadItem, (req, res) => res.json(req.item))

// Create an item for :userid in :categoryid (that user or an admin)
portfolioItemRouter.post('/:userid/:categoryid', validate('itemCreate'), async (req, res, next) => {
    try {
        const { userid, categoryid } = req.params
        if (!canAccess(req, userid)) return res.status(403).json({ errMsg: 'Forbidden' })
        if (!(await checkCategory(categoryid, userid))) return res.status(400).json({ errMsg: 'Please choose one of your categories.' })
        const item = await PortfolioItem.create({ ...req.body, userId: userid, categoryId: categoryid })
        res.status(201).json(item)
    } catch (err) { next(err) }
})

portfolioItemRouter.put('/:_id', loadItem, validate('itemUpdate'), async (req, res, next) => {
    try {
        if (req.body.categoryId && !(await checkCategory(req.body.categoryId, req.item.userId))) {
            return res.status(400).json({ errMsg: 'Please choose one of your categories.' })
        }
        req.item.set(req.body)
        res.json(await req.item.save())
    } catch (err) { next(err) }
})

portfolioItemRouter.delete('/:_id', loadItem, async (req, res, next) => {
    try {
        await req.item.deleteOne()
        res.json({ success: true, _id: req.item._id })
    } catch (err) { next(err) }
})

module.exports = portfolioItemRouter
