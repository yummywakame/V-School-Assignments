// Creates the demo portfolio (Jay Bloggs, a made-up photographer) and, once, your admin login.
// Safe to run again: it replaces Jay Bloggs' categories and items and leaves everyone else alone.
//
//   npm run seed
//
// Reads MONGODB_URI, DEMO_USERNAME (default jaybloggs), DEMO_PASSWORD (default attache-demo), SEED_ADMIN_USERNAME and
// SEED_ADMIN_PASSWORD from .env. Photos are in client/public/images/demo/ (see CREDITS.md there).
require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const User = require('../models/User.js')
const Category = require('../models/Category.js')
const PortfolioItem = require('../models/PortfolioItem.js')

const DEMO_USERNAME = (process.env.DEMO_USERNAME || 'jaybloggs').toLowerCase()
const { demoPassword } = require('../routes/auth.js')
const DEMO_PASSWORD = demoPassword()

// No real contact details: example.com and a 555-01xx number are reserved for examples
const demoProfile = {
    firstName: 'Jay',
    lastName: 'Bloggs',
    aboutMe: 'Jay Bloggs is a made-up photographer who shows what an Attaché portfolio looks like. Buildings, faces and faraway places.',
    address: '123 Example Street, Anytown',
    phone: '555-0123',
    email: 'jay@example.com',
    imgUrl: 'images/demo/jay-camera.jpg'
}

// The four photos from the 2019 demo, with their 2019 titles
const portfolio = {
    Architecture: [
        { title: 'Concrete', imgTitle: 'Bottom View of White Concrete Building', file: 'architecture-1.jpg', isFeatured: true }
    ],
    Portraits: [
        { title: 'Aged Beauty', imgTitle: 'Aged Beauty', file: 'portraits-1.jpg', isFeatured: false },
        { title: 'African Queen', imgTitle: 'African Queen', file: 'portraits-2.jpg', isFeatured: true }
    ],
    Travel: [
        { title: 'Winding Road', imgTitle: 'Winding Road', file: 'travel-1.jpg', isFeatured: true }
    ]
}

const main = async () => {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from .env')
    await mongoose.connect(process.env.MONGODB_URI)
    await User.init()

    // The read-only demo account. Its password is public: the login form fills it in.
    let jay = await User.findOne({ username: DEMO_USERNAME })
    if (!jay) jay = new User({ username: DEMO_USERNAME, password: DEMO_PASSWORD })
    jay.set({ ...demoProfile, password: DEMO_PASSWORD, isDemo: true, isAdmin: false })
    await jay.save()

    await PortfolioItem.deleteMany({ userId: jay._id })
    await Category.deleteMany({ userId: jay._id })
    let count = 0
    for (const [title, items] of Object.entries(portfolio)) {
        const category = await Category.create({ userId: jay._id, title })
        for (const item of items) {
            await PortfolioItem.create({
                userId: jay._id,
                categoryId: category._id,
                title: item.title,
                imgTitle: item.imgTitle,
                imgUrl: `images/demo/${item.file}`,
                description: item.imgTitle,
                link: '',
                isFeatured: item.isFeatured
            })
            count++
        }
    }
    console.log(`[o] Demo portfolio "${DEMO_USERNAME}": ${Object.keys(portfolio).length} categories, ${count} items`)

    // Your admin login, created once. Its password is never changed by this script.
    const adminName = (process.env.SEED_ADMIN_USERNAME || '').toLowerCase()
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || ''
    if (adminName && adminPassword) {
        if (adminPassword.length < 8) throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters')
        const existing = await User.findOne({ username: adminName })
        if (existing) {
            if (!existing.isAdmin) await User.updateOne({ _id: existing._id }, { isAdmin: true })
            console.log(`[o] Admin "${adminName}" already exists (password unchanged)`)
        } else {
            await new User({ username: adminName, password: adminPassword, isAdmin: true }).save()
            console.log(`[o] Admin "${adminName}" created`)
        }
    } else {
        console.log('[i] No SEED_ADMIN_USERNAME/SEED_ADMIN_PASSWORD in .env, so no admin login was created')
    }
}

main()
    .catch(err => {
        console.error('[!] Seed failed:', err.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
