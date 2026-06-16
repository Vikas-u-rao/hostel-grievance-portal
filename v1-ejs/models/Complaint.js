const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    student_id: {
        type: String,
        required: true
    },
    room_number: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['Electrical', 'Plumbing', 'WiFi', 'Other'],
        required: true
    },
    description: {
        type: String,
        required: true
    },
    image: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Resolved'],
        default: 'Pending'
    }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);