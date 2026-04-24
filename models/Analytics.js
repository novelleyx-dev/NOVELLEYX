const mongoose = require('mongoose');

/**
 * ANALYTICS SCHEMA
 * For Admin visibility into platform health
 */
const AnalyticsSchema = new mongoose.Schema({
    date: { type: Date, default: Date.now },
    totalRevenue: { type: Number, default: 0 },
    totalProfit: { type: Number, default: 0 },
    totalLoss: { type: Number, default: 0 },
    activeUsersCount: { type: Number, default: 0 },
    commissionGenerated: { type: Number, default: 0 }
});

module.exports = mongoose.model('Analytics', AnalyticsSchema);
