require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const Razorpay = require('razorpay');

/**
 * NOVELLEYX FOUNDATIONAL SERVER
 * This server handles authentication, payments, and system logic.
 */

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve frontend files

/**
 * DATABASE CONNECTION (MongoDB)
 */
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/novelleyx', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ NOVELLEYX Database Connected Successfully'))
.catch(err => console.error('❌ Database Connection Error:', err));

/**
 * RAZORPAY INTEGRATION
 * Only active if API keys are provided in .env
 */
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'YOUR_KEY_ID',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'YOUR_KEY_SECRET'
});

/**
 * CORE MODELS
 */
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Employee = require('./models/Employee');
const Analytics = require('./models/Analytics');
const Message = require('./models/Message');

// 1. AUTHENTICATION & SECURITY
app.use('/api/auth', require('./routes/auth'));

// 2. DASHBOARD ROUTES
app.use('/api/admin', require('./routes/admin'));
app.use('/api/employee', require('./routes/employee'));
app.use('/api/seller', require('./routes/seller'));
app.use('/api/payments', require('./routes/payments'));

// 3. MARKETPLACE DATA (Public/Auth controlled in router)
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find().populate('sellerId', 'fullName');
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. CONTACT FORM -> INTERNAL MESSAGING & WHATSAPP
const { sendWhatsAppAlert } = require('./services/whatsapp');
app.post('/api/contact', async (req, res) => {
    const { name, email, message, serviceType } = req.body;
    try {
        const newMessage = new Message({
            senderName: name,
            senderEmail: email,
            content: `[${serviceType || 'General'}] ${message}`,
            type: 'Contact-Form'
        });
        await newMessage.save();
        
        // TRIGGER WHATSAPP ALERT
        const alertMsg = `🚀 New Service Request!\nFrom: ${name}\nEmail: ${email}\nService: ${serviceType || 'General'}\nMessage: ${message}`;
        await sendWhatsAppAlert(alertMsg);
        
        res.json({ success: true, message: "Your request has been logged and the team has been notified via WhatsApp." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * SERVER ACTIVATION
 */
app.listen(PORT, () => {
    console.log(`🚀 NOVELLEYX Server running on http://localhost:${PORT}`);
});
