const mongoose = require('mongoose');

/**
 * ORDER SCHEMA
 * Handles Razorpay payments and commission splitting (10-20% for Novelleyx)
 */
const OrderSchema = new mongoose.Schema({
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        quantity: { type: Number, default: 1 },
        priceAtPurchase: { type: Number }
    }],
    totalAmount: { type: Number, required: true },
    commissionAmount: { type: Number }, // 10-20% cut for NOVELLEYX
    sellerPayout: { type: Number }, // Amount to be sent to seller
    paymentStatus: { 
        type: String, 
        enum: ['Pending', 'Completed', 'Failed'], 
        default: 'Pending' 
    },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);
