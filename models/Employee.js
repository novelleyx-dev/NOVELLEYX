const mongoose = require('mongoose');

/**
 * EMPLOYEE DATA SCHEMA
 * Specific metrics for employees and student interns
 */
const EmployeeSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tasks: [{
        title: { type: String },
        deadline: { type: Date },
        status: { type: String, enum: ['Assigned', 'In-Progress', 'Completed'], default: 'Assigned' }
    }],
    attendance: [{
        date: { type: Date, default: Date.now },
        punchIn: { type: String },
        punchOut: { type: String },
        status: { type: String, enum: ['Present', 'Absent', 'Leave'] }
    }],
    performanceMetrics: {
        tasksCompleted: { type: Number, default: 0 },
        rating: { type: Number, default: 5 },
        certifications: [{ type: String }]
    },
    isIntern: { type: Boolean, default: false }, // If Student Intern
    internshipDuration: { type: String, default: '6 Months' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Employee', EmployeeSchema);
