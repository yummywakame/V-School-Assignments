// Proves that one user can't read or change another user's data, and that admins can.
const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { start, stop, api, signup, makeAdmin, item } = require('./setup.js')

let alice, bob, admin, aliceCat, bobCat, aliceItem

before(async () => {
    await start()
    alice = await signup({ username: 'alice' })
    bob = await signup({ username: 'bob' })
    admin = await signup({ username: 'boss' })
    await makeAdmin(admin.user)
    aliceCat = (await api().post('/api/category/v1').set(alice.auth).send({ title: 'Travel' })).body
    bobCat = (await api().post('/api/category/v1').set(bob.auth).send({ title: 'Bob stuff' })).body
    aliceItem = (await api().post(`/api/portfolio/v1/${alice.user._id}/${aliceCat._id}`).set(alice.auth).send(item())).body
})
after(stop)

describe('users', () => {
    it('only admins can list every user, and without password hashes', async () => {
        assert.equal((await api().get('/api/user/v1').set(alice.auth)).status, 403)
        const res = await api().get('/api/user/v1').set(admin.auth)
        assert.equal(res.status, 200)
        assert.ok(res.body.length >= 3)
        assert.ok(res.body.every(u => u.password === undefined))
    })

    it("can't read, edit or delete another user", async () => {
        const url = `/api/user/v1/${alice.user._id}`
        assert.equal((await api().get(url).set(bob.auth)).status, 403)
        assert.equal((await api().put(url).set(bob.auth).send({ firstName: 'Hacked' })).status, 403)
        assert.equal((await api().delete(url).set(bob.auth)).status, 403)
        assert.equal((await api().get(url).set(alice.auth)).body.firstName, '')
    })

    it('accepts only profile fields, never username, password or isAdmin', async () => {
        const res = await api().put(`/api/user/v1/${alice.user._id}`).set(alice.auth)
            .send({ firstName: 'Alice', username: 'admin', password: 'hijacked!!', isAdmin: true, isDemo: true })
        assert.equal(res.status, 200)
        assert.equal(res.body.firstName, 'Alice')
        assert.equal(res.body.username, 'alice')
        assert.equal(res.body.isAdmin, false)
        assert.equal(res.body.password, undefined)
        assert.equal((await api().post('/auth/login').send({ username: 'alice', password: 'correct-horse' })).status, 200)
    })

    it('rejects unsafe image addresses', async () => {
        const url = `/api/user/v1/${alice.user._id}`
        assert.equal((await api().put(url).set(alice.auth).send({ imgUrl: 'javascript:alert(1)' })).status, 400)
        assert.equal((await api().put(url).set(alice.auth).send({ imgUrl: 'https://example.com/me.jpg' })).status, 200)
    })

    it('changes passwords only with the current one, and hashes the new one', async () => {
        const url = `/api/user/v1/${alice.user._id}/password`
        assert.equal((await api().put(url).set(alice.auth).send({ currentPassword: 'wrong-horse', newPassword: 'new-password' })).status, 400)
        assert.equal((await api().put(url).set(bob.auth).send({ currentPassword: 'correct-horse', newPassword: 'new-password' })).status, 403)
        assert.equal((await api().put(url).set(alice.auth).send({ currentPassword: 'correct-horse', newPassword: 'new-password' })).status, 200)
        assert.equal((await api().post('/auth/login').send({ username: 'alice', password: 'new-password' })).status, 200)
    })

    it('admins can edit any user', async () => {
        const res = await api().put(`/api/user/v1/${bob.user._id}`).set(admin.auth).send({ lastName: 'Builder' })
        assert.equal(res.status, 200)
        assert.equal(res.body.lastName, 'Builder')
    })
})

describe('categories', () => {
    it('are owned by the logged-in user, whatever the body says', async () => {
        const res = await api().post('/api/category/v1').set(bob.auth).send({ title: 'Sneaky', userId: alice.user._id })
        assert.equal(res.status, 201)
        assert.equal(res.body.userId, bob.user._id)
    })

    it("can't be listed, read, edited or deleted by another user", async () => {
        assert.equal((await api().get(`/api/category/v1/byuserid/${alice.user._id}`).set(bob.auth)).status, 403)
        assert.equal((await api().get(`/api/category/v1/bycatid/${aliceCat._id}`).set(bob.auth)).status, 403)
        assert.equal((await api().put(`/api/category/v1/${aliceCat._id}`).set(bob.auth).send({ title: 'Mine' })).status, 403)
        assert.equal((await api().delete(`/api/category/v1/${aliceCat._id}`).set(bob.auth)).status, 403)
        const mine = await api().get('/api/category/v1').set(bob.auth)
        assert.ok(mine.body.every(c => c.userId === bob.user._id))
    })

    it('admins can read and edit any category', async () => {
        assert.equal((await api().get(`/api/category/v1/byuserid/${alice.user._id}`).set(admin.auth)).status, 200)
        assert.equal((await api().put(`/api/category/v1/${bobCat._id}`).set(admin.auth).send({ title: 'Renamed' })).body.title, 'Renamed')
    })
})

describe('portfolio items', () => {
    it("can't be created for another user or in another user's category", async () => {
        assert.equal((await api().post(`/api/portfolio/v1/${alice.user._id}/${aliceCat._id}`).set(bob.auth).send(item())).status, 403)
        assert.equal((await api().post(`/api/portfolio/v1/${bob.user._id}/${aliceCat._id}`).set(bob.auth).send(item())).status, 400)
    })

    it("can't be listed, read, edited or deleted by another user", async () => {
        assert.equal((await api().get(`/api/portfolio/v1/search?userid=${alice.user._id}`).set(bob.auth)).status, 403)
        assert.equal((await api().get(`/api/portfolio/v1/${aliceItem._id}`).set(bob.auth)).status, 403)
        assert.equal((await api().put(`/api/portfolio/v1/${aliceItem._id}`).set(bob.auth).send({ title: 'Mine now' })).status, 403)
        assert.equal((await api().delete(`/api/portfolio/v1/${aliceItem._id}`).set(bob.auth)).status, 403)
        const mine = await api().get('/api/portfolio/v1').set(bob.auth)
        assert.deepEqual(mine.body, [])
    })

    it("can't be moved into another user's category or have their owner changed", async () => {
        assert.equal((await api().put(`/api/portfolio/v1/${aliceItem._id}`).set(alice.auth).send({ categoryId: bobCat._id })).status, 400)
        const res = await api().put(`/api/portfolio/v1/${aliceItem._id}`).set(alice.auth).send({ title: 'Bridge 2', userId: bob.user._id })
        assert.equal(res.status, 200)
        assert.equal(res.body.userId, alice.user._id)
    })

    it('reject javascript: links and image addresses', async () => {
        const url = `/api/portfolio/v1/${aliceItem._id}`
        assert.equal((await api().put(url).set(alice.auth).send({ link: 'javascript:alert(1)' })).status, 400)
        assert.equal((await api().put(url).set(alice.auth).send({ imgUrl: 'javascript:alert(1)' })).status, 400)
        assert.equal((await api().put(url).set(alice.auth).send({ imgUrl: 'images/demo/bridge.jpg' })).status, 200)
    })

    it('reject overlong text', async () => {
        const res = await api().put(`/api/portfolio/v1/${aliceItem._id}`).set(alice.auth).send({ title: 'x'.repeat(101) })
        assert.equal(res.status, 400)
    })

    it('admins can edit any item', async () => {
        const res = await api().put(`/api/portfolio/v1/${aliceItem._id}`).set(admin.auth).send({ title: 'Edited by admin' })
        assert.equal(res.status, 200)
    })

    it('are deleted with their category', async () => {
        const cat = (await api().post('/api/category/v1').set(bob.auth).send({ title: 'Temp' })).body
        const it1 = (await api().post(`/api/portfolio/v1/${bob.user._id}/${cat._id}`).set(bob.auth).send(item())).body
        assert.equal((await api().delete(`/api/category/v1/${cat._id}`).set(bob.auth)).status, 200)
        assert.equal((await api().get(`/api/portfolio/v1/${it1._id}`).set(bob.auth)).status, 404)
    })
})

describe('public portfolio', () => {
    it('loads without a login and leaves out private fields', async () => {
        const res = await api().get('/public/portfolio/alice')
        assert.equal(res.status, 200)
        assert.equal(res.body.user.username, 'alice')
        assert.equal(res.body.user.password, undefined)
        assert.equal(res.body.user.isAdmin, undefined)
        assert.equal(res.body.categories.length, 1)
        assert.equal(res.body.items.length, 1)
    })

    it('is read-only and 404s for unknown users', async () => {
        assert.equal((await api().get('/public/portfolio/nobody-here')).status, 404)
        assert.equal((await api().post('/public/portfolio/alice').send({})).status, 404)
        assert.equal((await api().delete('/public/portfolio/alice')).status, 404)
    })
})

describe('bad input', () => {
    it('returns 404 for malformed ids instead of crashing', async () => {
        assert.equal((await api().get('/api/portfolio/v1/not-an-id').set(alice.auth)).status, 404)
    })
})
