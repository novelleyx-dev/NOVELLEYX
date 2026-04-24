const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Order = require('../models/Order');
const Analytics = require('../models/Analytics');
const Product = require('../models/Product');

/**
 * @route   GET /api/admin/dashboard-stats
 * @desc    Get live database analytics for Admin
 * @access  Private (Admin only)
 */
router.get('/dashboard-stats', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }

    try {
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ /* logic for active users */ });
        
        const orders = await Order.find();
        const totalRevenue = orders.reduce((acc, order) => acc + order.amount, 0);
        const commissionCuts = totalRevenue * 0.15; // Assuming 15% platform cut

        const stats = {
            totalUsers,
            activeUsers,
            totalRevenue,
            commissionCuts,
            totalOrders: orders.length
        };

        res.json(stats);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

/**
 * @route   POST /api/admin/media-upload
 * @desc    No-Code media upload (Mock logic for embedding/storing links)
 * @access  Private (Admin only)
 */
router.post('/media-upload', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Access denied.' });
    }

    const { mediaType, url, title } = req.body;

    try {
        // In a real scenario, this might save to a Media model or update a config
        console.log(`[MEDIA UPLOAD] ${mediaType}: ${title} - ${url}`);
        res.json({ success: true, msg: 'Media embedded successfully' });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

module.exports = router;
