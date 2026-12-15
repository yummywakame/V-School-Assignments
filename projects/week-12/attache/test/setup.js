// Shared test setup: an in-memory MongoDB (never the real database) and the Express app.
process.env.NODE_ENV = 'test'
process.env.SECRET = 'test-secret-not-used-anywhere-else'
process.env.ALLOW_SIGNUP = 'true'
process.env.DEMO_USERNAME = 'demo'

const { MongoMemoryServer } = require('mongodb-memory-server')
const mongoose = require('mongoose')
const request = require('supertest')
const app = require('../app.js')
const User = require('../models/User.js')

let mongo

const start = async () => {
    mongo = await MongoMemoryServer.create()
    await mongoose.connect(mongo.getUri())
    await User.init() // builds the unique username index
}

const stop = async () => {
    await mongoose.disconnect()
    await mongo?.stop()
}

const api = () => request(app)

// Signs up a user through the API and returns { user, token, auth }
let count = 0
const signup = async (extra = {}) => {
    const res = await api().post('/auth/signup').send({ username: `user${++count}`, password: 'correct-horse', ...extra })
    if (res.status !== 201) throw new Error(`signup failed: ${res.status} ${JSON.stringify(res.body)}`)
    return { ...res.body, auth: { Authorization: `Bearer ${res.body.token}` } }
}

const makeAdmin = user => User.updateOne({ _id: user._id }, { isAdmin: true })

const item = (fields = {}) => ({
    title: 'Bridge', imgUrl: 'https://example.com/bridge.jpg', imgTitle: 'Bridge at dusk',
    description: 'A bridge.', link: 'https://example.com', isFeatured: true, ...fields
})

module.exports = { start, stop, api, signup, makeAdmin, item }
