const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (with role-based validation)
 * @access  Public
 */
router.post('/register', async (req, res) => {
    const { fullName, email, password, role, adminPin, employeePasskey, studentHiringId } = req.body;

    try {
        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        // ROLE-BASED VALIDATION
        if (role === 'admin') {
            if (adminPin !== process.env.ADMIN_MASTER_PIN) {
                return res.status(403).json({ msg: 'Invalid Admin Master PIN' });
            }
        } else if (role === 'employee') {
            if (!employeePasskey || employeePasskey.length !== 12) {
                return res.status(400).json({ msg: 'Invalid 12-digit Employee Passkey' });
            }
        } else if (role === 'student') {
            if (!studentHiringId) {
                return res.status(400).json({ msg: 'Hiring Form ID is required for Students' });
            }
        }

        // Create new user instance
        user = new User({
            fullName,
            email,
            password,
            role,
            adminPin: role === 'admin' ? adminPin : undefined,
            employeePasskey: role === 'employee' ? employeePasskey : undefined,
            studentCredentials: role === 'student' ? { hiringFormId: studentHiringId } : undefined
        });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        // Generate JWT
        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '24h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, role: user.role });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post('/login', async (req, res) => {
    const { loginCredential, password, role } = req.body;

    try {
        // Find user by email or employee passkey
        let user = await User.findOne({ 
            $or: [{ email: loginCredential }, { employeePasskey: loginCredential }],
            role: role
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Generate JWT
        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '24h' },
            (err, token) => {
                if (err) throw err;
                res.json({ 
                    token, 
                    role: user.role,
                    user: {
                        id: user.id,
                        fullName: user.fullName,
                        email: user.email
                    }
                });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

/**
 * @route   GET /api/auth/user
 * @desc    Get logged in user data
 * @access  Private
 */
router.get('/user', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
