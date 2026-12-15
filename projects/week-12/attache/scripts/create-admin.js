// Creates your admin login once. An admin can see and change every user, category and item.
// Safe to run again: an existing user is made an admin, and its password is never changed.
//
//   npm run create-admin
//
// Reads MONGODB_URI, SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD from .env.
require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const User = require('../models/User.js')

const main = async () => {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from .env')
    const adminName = (process.env.SEED_ADMIN_USERNAME || '').toLowerCase()
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || ''
    if (!adminName || !adminPassword) throw new Error('Set SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD in .env')
    if (adminPassword.length < 8) throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters')

    await mongoose.connect(process.env.MONGODB_URI)
    await User.init()
    const existing = await User.findOne({ username: adminName })
    if (existing) {
        if (!existing.isAdmin) await User.updateOne({ _id: existing._id }, { isAdmin: true })
        console.log(`[o] Admin "${adminName}" already exists (password unchanged)`)
    } else {
        await new User({ username: adminName, password: adminPassword, isAdmin: true }).save()
        console.log(`[o] Admin "${adminName}" created`)
    }
}

main()
    .catch(err => {
        console.error('[!] Create admin failed:', err.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
