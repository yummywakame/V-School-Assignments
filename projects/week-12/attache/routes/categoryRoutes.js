const express = require('express')
const Category = require('../models/Category.js')
const PortfolioItem = require('../models/PortfolioItem.js')
const { validate } = require('./validation.js')
const { canAccess, validId } = require('../middleware/auth.js')

const categoryRouter = express.Router()
categoryRouter.param('_id', validId)
categoryRouter.param('userid', validId)

// The logged-in user's categories
categoryRouter.get('/', async (req, res, next) => {
    try {
        res.json(await Category.find({ userId: req.user._id }).lean())
    } catch (err) { next(err) }
})

// One user's categories (that user or an admin)
categoryRouter.get('/byuserid/:userid', async (req, res, next) => {
    try {
        if (!canAccess(req, req.params.userid)) return res.status(403).json({ errMsg: 'Forbidden' })
        res.json(await Category.find({ userId: req.params.userid }).lean())
    } catch (err) { next(err) }
})

const loadCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params._id)
        if (!category) return res.status(404).json({ errMsg: 'Not found.' })
        if (!canAccess(req, category.userId)) return res.status(403).json({ errMsg: 'Forbidden' })
        req.category = category
        next()
    } catch (err) { next(err) }
}

// Returns an array, as in 2019, so the client code keeps working
categoryRouter.get('/bycatid/:_id', loadCategory, (req, res) => res.json([req.category]))

// New categories always belong to the logged-in user, whatever the body says
categoryRouter.post('/', validate('categoryCreate'), async (req, res, next) => {
    try {
        const category = await Category.create({ ...req.body, userId: req.user._id })
        res.status(201).json(category)
    } catch (err) { next(err) }
})

categoryRouter.put('/:_id', loadCategory, validate('categoryUpdate'), async (req, res, next) => {
    try {
        req.category.set(req.body)
        res.json(await req.category.save())
    } catch (err) { next(err) }
})

// Deleting a category also deletes its portfolio items
categoryRouter.delete('/:_id', loadCategory, async (req, res, next) => {
    try {
        await PortfolioItem.deleteMany({ categoryId: req.category._id })
        await req.category.deleteOne()
        res.json({ success: true, _id: req.category._id })
    } catch (err) { next(err) }
})

module.exports = categoryRouter
