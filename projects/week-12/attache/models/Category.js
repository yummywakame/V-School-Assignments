const mongoose = require('mongoose')
const { Schema } = mongoose

const categorySchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' }
})

module.exports = mongoose.model('Category', categorySchema)
