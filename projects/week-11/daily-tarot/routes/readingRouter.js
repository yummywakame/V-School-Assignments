const express = require('express')
const readingRouter = express.Router()
const Reading = require('../models/Reading.js')
const requireAdmin = require('../middleware/requireAdmin.js')

// Readings are always owned by the logged-in user (req.user from the JWT).
// The `user` field is never taken from the request body.
// Keys starting with $ are dropped too, so update operators can't be used to set it.
const withoutOwner = ({ user, _id, ...rest } = {}) => Object.fromEntries(
    Object.entries(rest).filter(([key]) => !key.startsWith('$'))
)

// GET ALL (admin only)
readingRouter.get('/', requireAdmin, async (req, res) => {
    try {
        const readings = await Reading.find()
        return res.status(200).json(readings)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ errMsg: 'Failed to retrieve readings.' })
    }
})

// GET ALL BY USER ID (self or admin)
// Note: this route must come before /:_id to avoid 'user' being treated as an id
readingRouter.get('/user/:user', async (req, res) => {
    if (req.params.user !== req.user._id && !req.user.isAdmin) {
        return res.status(403).json({ errMsg: 'Forbidden' })
    }
    try {
        const readings = await Reading.find({ user: req.params.user })
        return res.status(200).json(readings)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ errMsg: 'Failed to retrieve readings.' })
    }
})

// DELETE ALL BY USER ID (self only)
readingRouter.delete('/user/:user', async (req, res) => {
    if (req.params.user !== req.user._id) {
        return res.status(403).json({ errMsg: 'Forbidden' })
    }
    try {
        await Reading.deleteMany({ user: req.user._id })
        return res.status(200).json({ message: 'Successfully deleted all past readings.' })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ errMsg: 'Failed to delete readings.' })
    }
})

// GET ONE (owner or admin)
readingRouter.get('/:_id', async (req, res) => {
    try {
        const filter = req.user.isAdmin ? { _id: req.params._id } : { _id: req.params._id, user: req.user._id }
        const reading = await Reading.findOne(filter)
        if (!reading) return res.status(404).json({ errMsg: 'Reading not found.' })
        return res.status(200).json(reading)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ errMsg: 'Failed to retrieve reading.' })
    }
})

// POST Add One (owned by the logged-in user)
readingRouter.post('/', async (req, res) => {
    try {
        const newReading = new Reading({ ...withoutOwner(req.body), user: req.user._id })
        const saved = await newReading.save()
        return res.status(201).json(saved)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ errMsg: 'Failed to create reading.' })
    }
})

// DELETE ONE (owner only)
readingRouter.delete('/:_id', async (req, res) => {
    try {
        const deleted = await Reading.findOneAndDelete({ _id: req.params._id, user: req.user._id })
        if (!deleted) return res.status(404).json({ errMsg: 'Reading not found.' })
        return res.status(200).json({ message: `Successfully deleted reading with ID ${req.params._id}` })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ errMsg: 'Failed to delete reading.' })
    }
})

// PUT (owner only)
readingRouter.put('/:_id', async (req, res) => {
    try {
        const updated = await Reading.findOneAndUpdate(
            { _id: req.params._id, user: req.user._id },
            withoutOwner(req.body),
            { returnDocument: 'after', runValidators: true }
        )
        if (!updated) return res.status(404).json({ errMsg: 'Reading not found.' })
        return res.status(200).json(updated)
    } catch (err) {
        console.error(err)
        return res.status(500).json({ errMsg: 'Failed to update reading.' })
    }
})

module.exports = readingRouter
