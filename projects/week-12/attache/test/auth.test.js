const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')
const { start, stop, api, signup } = require('./setup.js')
const User = require('../models/User.js')

before(start)
after(stop)

describe('signup and login', () => {
    it('never returns the password hash', async () => {
        const alice = await signup({ username: 'alice' })
        assert.equal(alice.user.password, undefined)
        const login = await api().post('/auth/login').send({ username: 'alice', password: 'correct-horse' })
        assert.equal(login.status, 200)
        assert.equal(login.body.user.password, undefined)
    })

    it('stores a bcrypt hash, not the password', async () => {
        const stored = await User.findOne({ username: 'alice' }).lean()
        assert.match(stored.password, /^\$2[aby]\$/)
    })

    it('puts only the user id in a token that expires', async () => {
        const login = await api().post('/auth/login').send({ username: 'alice', password: 'correct-horse' })
        const payload = jwt.decode(login.body.token)
        assert.deepEqual(Object.keys(payload).sort(), ['_id', 'exp', 'iat'])
        assert.ok(payload.exp - payload.iat <= 7 * 24 * 3600)
    })

    it('stops at a wrong password and sends no token', async () => {
        const res = await api().post('/auth/login').send({ username: 'alice', password: 'wrong-horse' })
        assert.equal(res.status, 401)
        assert.equal(res.body.token, undefined)
    })

    it('refuses duplicate and unsafe usernames, short passwords and extra fields', async () => {
        assert.equal((await api().post('/auth/signup').send({ username: 'ALICE', password: 'correct-horse' })).status, 409)
        assert.equal((await api().post('/auth/signup').send({ username: '../x', password: 'correct-horse' })).status, 400)
        assert.equal((await api().post('/auth/signup').send({ username: 'api', password: 'correct-horse' })).status, 400)
        assert.equal((await api().post('/auth/signup').send({ username: 'shorty', password: 'short' })).status, 400)
        const res = await api().post('/auth/signup').send({ username: 'mallory', password: 'correct-horse', isAdmin: true, isDemo: true })
        assert.equal(res.status, 201)
        assert.equal(res.body.user.isAdmin, false)
        assert.equal(res.body.user.isDemo, false)
    })

    it('refuses signup when it is turned off', async () => {
        process.env.ALLOW_SIGNUP = 'false'
        try {
            assert.equal((await api().post('/auth/signup').send({ username: 'nobody', password: 'correct-horse' })).status, 403)
            assert.equal((await api().get('/auth/config')).body.signupEnabled, false)
        } finally {
            process.env.ALLOW_SIGNUP = 'true'
        }
    })

    it('leaves signup open when ALLOW_SIGNUP is not set', async () => {
        delete process.env.ALLOW_SIGNUP
        try {
            assert.equal((await api().get('/auth/config')).body.signupEnabled, true)
        } finally {
            process.env.ALLOW_SIGNUP = 'true'
        }
    })

    it('rejects missing, forged and expired tokens', async () => {
        const alice = await User.findOne({ username: 'alice' })
        assert.equal((await api().get('/api/category/v1')).status, 401)
        const forged = jwt.sign({ _id: String(alice._id) }, 'not-the-secret')
        assert.equal((await api().get('/api/category/v1').set('Authorization', `Bearer ${forged}`)).status, 401)
        const expired = jwt.sign({ _id: String(alice._id), exp: Math.floor(Date.now() / 1000) - 10 }, process.env.SECRET)
        assert.equal((await api().get('/api/category/v1').set('Authorization', `Bearer ${expired}`)).status, 401)
    })
})

describe('the demo account', () => {
    let demo
    before(async () => {
        await new User({ username: 'demo', password: 'attache-demo', isDemo: true }).save()
    })

    it('is offered on the login page and logs in with its public password', async () => {
        const config = await api().get('/auth/config')
        assert.deepEqual(config.body.demo, { username: 'demo', password: 'attache-demo' })
        const res = await api().post('/auth/login').send(config.body.demo)
        assert.equal(res.status, 200)
        assert.equal(res.body.user.isDemo, true)
        demo = { Authorization: `Bearer ${res.body.token}` }
    })

    it('can read but not change anything', async () => {
        assert.equal((await api().get('/api/category/v1').set(demo)).status, 200)
        const res = await api().post('/api/category/v1').set(demo).send({ title: 'Junk' })
        assert.equal(res.status, 403)
        assert.equal(res.body.errMsg, 'This demo is read-only.')
        const me = (await api().get('/api/category/v1').set(demo)).body
        assert.equal(me.length, 0)
    })
})

describe('client files', () => {
    it('answers a missing build file with a plain 404, not the page', async () => {
        const res = await api().get('/assets/missing.css')
        assert.equal(res.status, 404)
        assert.doesNotMatch(res.headers['content-type'], /html/)
    })

    it('serves the demo photos at images/demo/', async () => {
        const res = await api().get('/images/demo/jay-camera.jpg')
        assert.equal(res.status, 200)
        assert.match(res.headers['content-type'], /image\/jpeg/)
    })
})
