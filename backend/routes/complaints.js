const express = require('express');
const multer = require('multer');
const path = require('path');
const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Comment = require('../models/Comment');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads/')),
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    }
});
const fileFilter = (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif/;
    allowed.test(file.mimetype) ? cb(null, true) : cb(new Error('Only image files allowed.'), false);
};
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter });

// GET /api/complaints  - student: own complaints; admin: all
router.get('/', protect, async (req, res) => {
    try {
        const filter = req.user.role === 'student' ? { student_id: req.user.student_id } : {};
        const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
        res.json({ complaints });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/complaints  - student only
router.post('/', protect, authorize('student'), upload.single('image'), async (req, res) => {
    try {
        const { room_number, category, description, priority } = req.body;

        const roomPattern = /^[A-Za-z0-9-]+$/;
        if (!room_number || !roomPattern.test(room_number.trim()) || room_number.trim().length < 2 || room_number.trim().length > 10) {
            return res.status(400).json({ message: 'Invalid room number. Use letters, numbers, hyphens (e.g., A-201), 2-10 chars.' });
        }
        const validCategories = ['Electrical', 'Plumbing', 'WiFi', 'Other'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({ message: 'Invalid category.' });
        }
        if (!description || description.trim().length < 10 || description.trim().length > 500) {
            return res.status(400).json({ message: 'Description must be 10-500 characters.' });
        }
        const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
        const resolvedPriority = priority && validPriorities.includes(priority) ? priority : 'Medium';

        const complaint = await Complaint.create({
            student_id: req.user.student_id,
            room_number: room_number.trim(),
            category,
            description: description.trim(),
            priority: resolvedPriority,
            image: req.file ? `/uploads/${req.file.filename}` : null
        });

        // Notify all admins about the new complaint
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('complaint:new', {
                message: `New ${resolvedPriority} priority complaint submitted by ${req.user.username}.`,
                complaint
            });
        }

        res.status(201).json({ complaint });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/complaints/:id
router.get('/:id', protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid complaint ID.' });
        }
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

        if (req.user.role === 'student' && complaint.student_id !== req.user.student_id) {
            return res.status(403).json({ message: 'Access denied.' });
        }

        const comments = await Comment.find({ complaint_id: req.params.id }).sort({ createdAt: 1 });
        res.json({ complaint, comments });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PATCH /api/complaints/:id/status  - admin only
router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['Pending', 'In Progress', 'Resolved'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value.' });
        }
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

        // Notify the student who owns this complaint
        const io = req.app.get('io');
        if (io) {
            // Look up student's user id by student_id
            const User = require('../models/User');
            const owner = await User.findOne({ student_id: complaint.student_id }).select('_id');
            if (owner) {
                io.to(owner._id.toString()).emit('complaint:statusChanged', {
                    message: `Your complaint (Room ${complaint.room_number}) status changed to ${status}.`,
                    complaintId: complaint._id,
                    status
                });
            }
        }

        res.json({ complaint });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/complaints/:id
router.delete('/:id', protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid complaint ID.' });
        }
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

        // Students can only delete their own
        if (req.user.role === 'student' && complaint.student_id !== req.user.student_id) {
            return res.status(403).json({ message: 'Access denied.' });
        }

        await Complaint.findByIdAndDelete(req.params.id);
        await Comment.deleteMany({ complaint_id: req.params.id });
        res.json({ message: 'Complaint deleted.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/complaints/:id/comments
router.post('/:id/comments', protect, async (req, res) => {
    try {
        const { comment } = req.body;
        if (!comment || comment.trim().length < 3 || comment.trim().length > 500) {
            return res.status(400).json({ message: 'Comment must be 3-500 characters.' });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid complaint ID.' });
        }
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

        if (req.user.role === 'student' && complaint.student_id !== req.user.student_id) {
            return res.status(403).json({ message: 'Access denied.' });
        }

        const newComment = await Comment.create({
            complaint_id: req.params.id,
            username: req.user.username,
            role: req.user.role === 'admin' ? 'Admin' : 'Student',
            comment: comment.trim()
        });

        // Notify the other party about the new comment
        const io = req.app.get('io');
        if (io) {
            if (req.user.role === 'admin') {
                // Admin commented — notify the student
                const User = require('../models/User');
                const owner = await User.findOne({ student_id: complaint.student_id }).select('_id');
                if (owner) {
                    io.to(owner._id.toString()).emit('complaint:newComment', {
                        message: `Admin replied to your complaint (Room ${complaint.room_number}).`,
                        complaintId: complaint._id
                    });
                }
            } else {
                // Student commented — notify all admins
                io.to('admins').emit('complaint:newComment', {
                    message: `${req.user.username} added a comment on complaint (Room ${complaint.room_number}).`,
                    complaintId: complaint._id
                });
            }
        }

        res.status(201).json({ comment: newComment });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PATCH /api/complaints/:id/rating  - student only, complaint must be Resolved, one-time only
router.patch('/:id/rating', protect, authorize('student'), async (req, res) => {
    try {
        const { rating } = req.body;
        const ratingNum = parseInt(rating, 10);
        if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
            return res.status(400).json({ message: 'Rating must be a number between 1 and 5.' });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid complaint ID.' });
        }
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

        if (complaint.student_id !== req.user.student_id) {
            return res.status(403).json({ message: 'Access denied.' });
        }
        if (complaint.status !== 'Resolved') {
            return res.status(400).json({ message: 'Only resolved complaints can be rated.' });
        }
        if (complaint.rating !== null && complaint.rating !== undefined) {
            return res.status(400).json({ message: 'You have already rated this complaint.' });
        }

        complaint.rating = ratingNum;
        await complaint.save();

        res.json({ complaint });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
