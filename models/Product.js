const mongoose = require('mongoose');

/**
 * PRODUCT SCHEMA
 * Multi-vendor marketplace support
 */
const ProductSchema = new mongoose.Schema({
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true },
    category: { 
        type: String, 
        enum: ['Physical', 'Mini-Course', 'Service', 'Subscription'], 
        required: true 
    },
    images: [{ type: String }], // Array of image URLs
    marketingLink: { type: String }, // Pinterest-style link
    isFeatured: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', ProductSchema);
