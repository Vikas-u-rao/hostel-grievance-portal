const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    student_id:  { type: String, required: true, trim: true },
    room_number: { type: String, required: true, trim: true },
    category:    { type: String, enum: ['Electrical', 'Plumbing', 'WiFi', 'Other'], required: true },
    description: { type: String, required: true, trim: true },
    image:       { type: String, default: null },
    status:      { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
    priority:    { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    rating:      { type: Number, min: 1, max: 5, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
