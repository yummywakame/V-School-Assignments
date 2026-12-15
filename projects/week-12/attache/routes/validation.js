// Joi schemas for everything the API accepts. Unknown keys are stripped, so a request
// can never set fields like userId, isAdmin, isDemo or password where it shouldn't.
const Joi = require('joi')

// Usernames end up in public addresses (/:username), so keep them URL-safe.
const username = Joi.string().trim().lowercase().pattern(/^[a-z0-9][a-z0-9_-]{2,29}$/)
    // Names the app itself uses in its addresses
    .invalid('api', 'auth', 'public', 'assets', 'images', 'admin')
    .messages({ 'string.pattern.base': 'Usernames are 3 to 30 letters, numbers, - or _.', 'any.invalid': 'That username is not available.' })

const password = Joi.string().min(8).max(128)

// Images: an https/http address, or one of the app's own images (images/...).
// This blocks javascript:, data: and other schemes in <img src> and CSS url().
const imageUrl = Joi.alternatives().try(
    Joi.string().trim().max(2048).uri({ scheme: ['https', 'http'] }),
    Joi.string().trim().pattern(/^images\/[a-z0-9/_.-]{1,200}$/i)
).messages({ 'alternatives.match': 'Use an image address that starts with https://' })

// Links: only http(s), so a link can never run script when clicked.
const linkUrl = Joi.string().trim().max(2048).uri({ scheme: ['https', 'http'] })
    .messages({ 'string.uriCustomScheme': 'Links must start with https://' })

const text = max => Joi.string().trim().max(max).allow('')

const opts = { stripUnknown: true, abortEarly: true }

const schemas = {
    signup: Joi.object({ username: username.required(), password: password.required() }),
    login: Joi.object({ username: Joi.string().trim().lowercase().max(30).required(), password: Joi.string().max(1024).required() }),
    userUpdate: Joi.object({
        firstName: text(50),
        lastName: text(50),
        aboutMe: text(2000),
        email: Joi.string().trim().max(254).email({ tlds: { allow: false } }).allow(''),
        address: text(200),
        phone: Joi.string().trim().max(30).pattern(/^[0-9+().\s-]*$/).allow('')
            .messages({ 'string.pattern.base': 'Phone numbers can only use digits, spaces and + ( ) . -' }),
        imgUrl: imageUrl.allow('')
    }),
    passwordChange: Joi.object({ currentPassword: Joi.string().max(1024).required(), newPassword: password.required() }),
    categoryCreate: Joi.object({ title: Joi.string().trim().min(1).max(60).required(), description: text(500) }),
    categoryUpdate: Joi.object({ title: Joi.string().trim().min(1).max(60), description: text(500) }).min(1),
    itemCreate: Joi.object({
        title: Joi.string().trim().min(1).max(100).required(),
        imgUrl: imageUrl.required(),
        imgTitle: Joi.string().trim().min(1).max(100).required(),
        description: text(2000),
        link: linkUrl.allow(''),
        isFeatured: Joi.boolean().default(false),
        categoryId: Joi.string().hex().length(24)
    }),
    itemUpdate: Joi.object({
        title: Joi.string().trim().min(1).max(100),
        imgUrl: imageUrl,
        imgTitle: Joi.string().trim().min(1).max(100),
        description: text(2000),
        link: linkUrl.allow(''),
        isFeatured: Joi.boolean(),
        categoryId: Joi.string().hex().length(24)
    }).min(1)
}

// Express middleware: validates req.body against a schema and replaces it with the clean value.
const validate = name => (req, res, next) => {
    const { error, value } = schemas[name].validate(req.body ?? {}, opts)
    if (error) return res.status(400).json({ errMsg: error.details[0].message })
    req.body = value
    next()
}

module.exports = { validate, schemas }
