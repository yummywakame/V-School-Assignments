// Loads the card text in card-text.json into the `cards` collection.
// The text is original writing for Daily Tarot, with the Description tab describing the
// public-domain 1909 Rider-Waite art.
//
//   node scripts/update-card-text.js          dry run: shows what would change
//   node scripts/update-card-text.js --write  writes to the database in MONGODB_URI (.env)
//
// An empty collection gets all 78 cards. Otherwise only the text fields (meaning_up,
// meaning_rev, meaning_up_long, meaning_rev_long, desc) are updated, matched by
// name_short, so card ids, element and astrology stay as they are.
require('dotenv').config()
const mongoose = require('mongoose')
const Card = require('../models/Card.js')
const cards = require('./card-text.json')

const TEXT_FIELDS = ['meaning_up', 'meaning_rev', 'meaning_up_long', 'meaning_rev_long', 'desc']
const write = process.argv.includes('--write')

const main = async () => {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set (see .env.example)')
    await mongoose.connect(process.env.MONGODB_URI)
    const count = await Card.countDocuments()
    console.log(`Database "${mongoose.connection.name}" has ${count} cards. ${write ? 'Writing.' : 'Dry run.'}`)

    if (count === 0) {
        console.log(`Would insert ${cards.length} cards.`)
        if (write) await Card.insertMany(cards)
    } else {
        let matched = 0
        const missing = []
        for (const card of cards) {
            const existing = await Card.findOne({ name_short: card.name_short }).select('_id')
            if (!existing) { missing.push(card.name_short); continue }
            matched++
            if (write) {
                const update = {}
                for (const field of TEXT_FIELDS) update[field] = card[field]
                await Card.updateOne({ _id: existing._id }, { $set: update })
            }
        }
        console.log(`${write ? 'Updated' : 'Would update'} ${matched} cards.`)
        if (missing.length) console.log(`Not in the database (skipped): ${missing.join(', ')}`)
    }
    await mongoose.disconnect()
}

main().catch(err => {
    console.error(err.message)
    process.exit(1)
})
