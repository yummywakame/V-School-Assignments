// The Express app: middleware, routes and the client. server.js loads the env, connects to
// MongoDB and starts listening; the tests load this file directly.
const express = require('express')
const morgan = require('morgan')
const helmet = require('helmet')
const { rateLimit } = require('express-rate-limit')
const path = require('path')
const { requireAuth, blockDemoWrites } = require('./middleware/auth.js')

const app = express()

// Live it is served from a subpath (APP_BASE=/demos/attache, no trailing slash), which
// must match the client's VITE_BASE_PATH. Locally it is usually empty (the domain root).
const APP_BASE = (process.env.APP_BASE ?? '').replace(/\/$/, '')
const isProd = process.env.NODE_ENV === 'production'
const isTest = process.env.NODE_ENV === 'test'

// Behind Passenger/Apache: needed so rate limits see the visitor's IP
app.set('trust proxy', 1)

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: { errMsg: 'Too many requests. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => isTest
}))

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            // Cloudflare Web Analytics: Cloudflare adds its visitor-stats script to the live pages
            scriptSrc: ["'self'", 'https://static.cloudflareinsights.com'],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            // Portfolio images can be any https address the owner pastes in
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'", 'https://cloudflareinsights.com'],
            // upgrade-insecure-requests and HSTS break plain-HTTP local addresses
            upgradeInsecureRequests: isProd ? [] : null
        }
    },
    strictTransportSecurity: isProd ? { maxAge: 31536000, includeSubDomains: true } : false
}))

if (!isTest) app.use(morgan(isProd ? 'combined' : 'dev'))

// Small bodies only: the largest field is 2,000 characters
app.use(express.json({ limit: '20kb' }))

const STATIC_DIR = path.join(__dirname, 'client', 'build')
const staticFiles = express.static(STATIC_DIR, { index: false })
app.use(APP_BASE + '/', staticFiles)
// The demo's photos (demo/images) are kept apart from the app and served at images/demo/
app.use(APP_BASE + '/images/demo', express.static(path.join(__dirname, 'demo', 'images'), { index: false }))

const mount = p => APP_BASE + p

app.use(mount('/auth'), require('./routes/auth.js'))
app.use(mount('/public'), require('./routes/publicRoutes.js'))

// Everything under /api needs a login, and the demo account can't change anything
app.use(mount('/api'), requireAuth, blockDemoWrites)
app.use(mount('/api/user/v1'), require('./routes/userRoutes.js'))
app.use(mount('/api/category/v1'), require('./routes/categoryRoutes.js'))
app.use(mount('/api/portfolio/v1'), require('./routes/portfolioRoutes.js'))

// Unknown API paths get a JSON 404 instead of the client's index.html
const notFound = (req, res) => res.status(404).json({ errMsg: 'Not found.' })
app.use(mount('/auth'), notFound)
app.use(mount('/public'), notFound)
app.use(mount('/api'), notFound)
// A missing build file (e.g. an old page asking for last build's stylesheet) is a plain 404, not index.html
app.use(mount('/assets'), (req, res) => res.status(404).type('text/plain').send('Not found.'))

// Any other path is a client route (e.g. /jaybloggs/cat/123), so page refreshes work
const sendClient = (req, res) => {
    res.set('Cache-Control', 'no-cache')
    res.sendFile(path.join(STATIC_DIR, 'index.html'), err => {
        if (err) res.status(404).send('The client has not been built yet. Run npm run build in client/.')
    })
}
if (APP_BASE) app.get(APP_BASE, sendClient)
app.get(mount('/{*splat}'), sendClient)

// Malformed JSON and other errors
app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500
    if (status >= 500) console.error(err)
    res.status(status).json({ errMsg: status >= 500 ? 'Something went wrong.' : 'Bad request.' })
})

module.exports = app
