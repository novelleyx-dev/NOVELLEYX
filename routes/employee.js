const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Employee = require('../models/Employee');
const Message = require('../models/Message');

/**
 * @route   POST /api/employee/punch
 * @desc    Shift Punch-in/Punch-out system
 * @access  Private (Employee only)
 */
router.post('/punch', auth, async (req, res) => {
    if (req.user.role !== 'employee' && req.user.role !== 'student') {
        return res.status(403).json({ msg: 'Access denied.' });
    }

    const { type } = req.body; // 'in' or 'out'
    const currentTime = new Date().toLocaleTimeString();
    const today = new Date().setHours(0,0,0,0);

    try {
        let employeeData = await Employee.findOne({ userId: req.user.id });
        if (!employeeData) {
            employeeData = new Employee({ userId: req.user.id, attendance: [] });
        }

        let todayRecord = employeeData.attendance.find(a => new Date(a.date).setHours(0,0,0,0) === today);

        if (type === 'in') {
            if (todayRecord && todayRecord.punchIn) {
                return res.status(400).json({ msg: 'Already punched in today' });
            }
            if (!todayRecord) {
                employeeData.attendance.push({ date: new Date(), punchIn: currentTime, status: 'Present' });
            } else {
                todayRecord.punchIn = currentTime;
                todayRecord.status = 'Present';
            }
        } else if (type === 'out') {
            if (!todayRecord || !todayRecord.punchIn) {
                return res.status(400).json({ msg: 'Must punch in first' });
            }
            todayRecord.punchOut = currentTime;
        }

        await employeeData.save();
        res.json({ success: true, currentTime, attendance: employeeData.attendance });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

/**
 * @route   GET /api/employee/dashboard
 * @desc    Get tasks and internal chat
 * @access  Private
 */
router.get('/dashboard', auth, async (req, res) => {
    try {
        const employeeData = await Employee.findOne({ userId: req.user.id });
        const messages = await Message.find({ type: 'Internal-Chat' }).sort({ createdAt: -1 }).limit(50);
        
        res.json({
            tasks: employeeData ? employeeData.tasks : [],
            performance: employeeData ? employeeData.performanceMetrics : {},
            messages: messages.reverse()
        });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

/**
 * @route   POST /api/employee/chat
 * @desc    Send a message to team chat
 * @access  Private
 */
router.post('/chat', auth, async (req, res) => {
    const { content } = req.body;
    try {
        const newMessage = new Message({
            senderId: req.user.id,
            content,
            type: 'Internal-Chat'
        });
        await newMessage.save();
        res.json(newMessage);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

module.exports = router;
