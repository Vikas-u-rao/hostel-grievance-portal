const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Create transporter once at module load (not per-request)
const transporter = process.env.EMAIL_USER && process.env.EMAIL_PASS
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    })
    : null;

// Helper: sign JWT
const signToken = (user) => {
    return jwt.sign(
        { id: user._id, username: user.username, role: user.role, student_id: user.student_id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password, student_id } = req.body;

        const usernamePattern = /^[A-Za-z0-9_]+$/;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const studentIdPattern = /^[A-Za-z0-9_-]+$/;

        if (!username || !email || !password || !student_id) {
            return res.status(400).json({ message: 'All fields are required.' });
        }
        if (!usernamePattern.test(username.trim()) || username.trim().length < 3 || username.trim().length > 20) {
            return res.status(400).json({ message: 'Username must be 3-20 characters (letters, numbers, underscore only).' });
        }
        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({ message: 'Invalid email address.' });
        }
        if (!studentIdPattern.test(student_id.trim()) || student_id.trim().length < 3 || student_id.trim().length > 15) {
            return res.status(400).json({ message: 'Student ID must be 3-15 characters (letters, numbers, _ and - only).' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters.' });
        }

        const existing = await User.findOne({ $or: [{ username }, { email }] });
        if (existing) {
            return res.status(409).json({ message: 'Username or email already in use.' });
        }

        const user = await User.create({ username, email, password, role: 'student', student_id });
        const token = signToken(user);

        res.status(201).json({ token, user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({ message: 'Username, password and role are required.' });
        }

        const user = await User.findOne({ username, role }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid username, password, or role.' });
        }

        const token = signToken(user);
        res.json({ token, user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/auth/me  - get current user from token
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json({ user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required.' });

        const user = await User.findOne({ email });
        // Always respond the same to prevent email enumeration
        if (!user) {
            return res.json({ message: 'If that email exists, a reset link has been sent.' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetToken = resetToken;
        user.resetTokenExpiry = Date.now() + 3600000;
        await user.save();

        const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

        // Send email if credentials configured, otherwise just return the URL (dev mode)
        if (transporter) {
            await transporter.sendMail({
                from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
                to: user.email,
                subject: 'Hostel Grievance Portal - Password Reset',
                html: `
                    <p>You requested a password reset for your Hostel Grievance Portal account.</p>
                    <p>Click the link below to reset your password. This link expires in 1 hour.</p>
                    <a href="${resetUrl}">${resetUrl}</a>
                    <p>If you did not request this, please ignore this email.</p>
                `
            });
            return res.json({ message: 'Password reset email sent.' });
        }

        // Dev mode: return the token in response
        res.json({ message: 'Reset link generated (dev mode).', resetUrl });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/auth/reset-password/:token
router.post('/reset-password/:token', async (req, res) => {
    try {
        const { password } = req.body;
        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters.' });
        }

        const user = await User.findOne({
            resetToken: req.params.token,
            resetTokenExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset token.' });
        }

        user.password = password;
        user.resetToken = null;
        user.resetTokenExpiry = null;
        await user.save();

        res.json({ message: 'Password reset successful. Please log in.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
