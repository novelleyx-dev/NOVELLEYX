const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const auth = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * @route   POST /api/payments/create-order
 * @desc    Create a Razorpay order & calculate commissions
 * @access  Private
 */
router.post('/create-order', auth, async (req, res) => {
    const { items, totalAmount } = req.body;

    try {
        // Commission splitting algorithm (e.g., 15% platform cut)
        const commissionRate = 0.15;
        const commissionAmount = totalAmount * commissionRate;
        const sellerPayout = totalAmount - commissionAmount;

        const options = {
            amount: totalAmount * 100, // Amount in paise
            currency: 'INR',
            receipt: `receipt_${Date.now()}`
        };

        const razorpayOrder = await razorpay.orders.create(options);

        const newOrder = new Order({
            buyerId: req.user.id,
            items,
            totalAmount,
            commissionAmount,
            sellerPayout,
            razorpayOrderId: razorpayOrder.id,
            paymentStatus: 'Pending'
        });

        await newOrder.save();
        res.json({ razorpayOrder, orderId: newOrder._id });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

/**
 * @route   POST /api/payments/verify
 * @desc    Verify Razorpay signature
 * @access  Private
 */
router.post('/verify', auth, async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, internalOrderId } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(sign.toString())
        .digest("hex");

    if (razorpay_signature === expectedSign) {
        // Payment successful
        await Order.findByIdAndUpdate(internalOrderId, {
            paymentStatus: 'Completed',
            razorpayPaymentId: razorpay_payment_id
        });

        // Update inventory logic could go here
        
        res.json({ success: true, msg: "Payment verified successfully" });
    } else {
        res.status(400).json({ success: false, msg: "Invalid signature" });
    }
});

module.exports = router;
