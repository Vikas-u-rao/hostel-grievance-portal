const express = require('express');
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics  - admin only
// Returns complaint counts by category, status, and monthly trend
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const complaints = await Complaint.find({});

        // By status
        const byStatus = {
            Pending:    complaints.filter(c => c.status === 'Pending').length,
            'In Progress': complaints.filter(c => c.status === 'In Progress').length,
            Resolved:   complaints.filter(c => c.status === 'Resolved').length
        };

        // By category
        const byCategory = {
            Electrical: complaints.filter(c => c.category === 'Electrical').length,
            Plumbing:   complaints.filter(c => c.category === 'Plumbing').length,
            WiFi:       complaints.filter(c => c.category === 'WiFi').length,
            Other:      complaints.filter(c => c.category === 'Other').length
        };

        // Monthly trend (last 6 months)
        const now = new Date();
        const monthlyTrend = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const nextD = new Date(d.getFullYear(), d.getMonth() + 1, 1);
            const count = complaints.filter(c => c.createdAt >= d && c.createdAt < nextD).length;
            monthlyTrend.push({
                month: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
                count
            });
        }

        res.json({ total: complaints.length, byStatus, byCategory, monthlyTrend });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
