const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const { Schema } = mongoose

const userSchema = new Schema({
    // Usernames are part of public portfolio addresses (/:username), so they are unique
    // and limited to URL-safe characters (validated in routes/validation.js).
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    imgUrl: { type: String, default: '' },
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    aboutMe: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    // Full access to every user's data. Set by hand in the database (see README).
    isAdmin: { type: Boolean, default: false },
    // The public demo account: it can log in and look around, but every change is refused.
    isDemo: { type: Boolean, default: false }
})

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return
    this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.checkPassword = function (passwordAttempt) {
    return bcrypt.compare(passwordAttempt, this.password)
}

userSchema.methods.withoutPassword = function () {
    const user = this.toObject()
    delete user.password
    delete user.__v
    return user
}

module.exports = mongoose.model('User', userSchema)
