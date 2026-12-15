const mongoose = require('mongoose')
const { Schema } = mongoose

const portfolioItemSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    title: { type: String, required: true, trim: true },
    imgUrl: { type: String, required: true },
    imgTitle: { type: String, required: true },
    description: { type: String, default: '' },
    link: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false }
})

// Keeps the 2019 collection name ("portfolios")
module.exports = mongoose.model('Portfolio', portfolioItemSchema)
