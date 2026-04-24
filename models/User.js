const mongoose = require('mongoose');

/**
 * USER SCHEMA
 * Handles all 5 levels of authentication:
 * 1. Admin (Master PIN: 161706)
 * 2. Employee (12-digit passkey)
 * 3. Client/Seller
 * 4. User/Small Client
 * 5. Student Intern
 */
const UserSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // Hashed password
    role: { 
        type: String, 
        enum: ['admin', 'employee', 'seller', 'user', 'student'], 
        default: 'user' 
    },
    
    // Auth specific fields
    adminPin: { type: String }, // For Admin Level
    employeePasskey: { type: String }, // 12-digit code for Employees
    studentCredentials: {
        hiringFormId: { type: String },
        collegeName: { type: String },
        isApproved: { type: Boolean, default: false }
    },
    
    // Profile & Social
    profileImage: { type: String, default: 'default-profile.png' },
    whatsappNumber: { type: String },
    
    // UI Customization (Dynamic Theming for Admin)
    themeSettings: {
        primaryColor: { type: String, default: '#8b5cf6' }, // Purple
        secondaryColor: { type: String, default: '#06b6d4' } // Cyan
    },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
