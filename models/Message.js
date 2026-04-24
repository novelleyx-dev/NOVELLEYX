const mongoose = require('mongoose');

/**
 * MESSAGE SCHEMA
 * Handles internal team chat and contact form inquiries
 */
const MessageSchema = new mongoose.Schema({
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional for public contact form
    senderName: { type: String },
    senderEmail: { type: String },
    content: { type: String, required: true },
    type: { 
        type: String, 
        enum: ['Internal-Chat', 'Contact-Form', 'System-Alert'], 
        default: 'Internal-Chat' 
    },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', MessageSchema);
