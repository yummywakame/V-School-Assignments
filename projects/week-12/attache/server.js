require('dotenv').config({ quiet: true })

const missing = ['MONGODB_URI', 'SECRET'].filter(name => !process.env[name])
if (missing.length) {
    console.error(`[!] Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`)
    process.exit(1)
}

const mongoose = require('mongoose')
const app = require('./app.js')

const PORT = process.env.PORT || 7000

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('[o] Connected to the database'))
    .catch(err => {
        console.error('[!] Database connection failed:', err.message)
        process.exit(1)
    })

app.listen(PORT, () => console.log(`[o] Attaché is running on port ${PORT}${process.env.APP_BASE ? ` at ${process.env.APP_BASE}` : ''}`))
