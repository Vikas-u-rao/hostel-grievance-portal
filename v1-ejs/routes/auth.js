const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Login route
router.post('/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        
        const user = await User.findOne({ username, password, role });
        
        if (!user) {
            return res.status(401).send('Invalid credentials');
        }
        
        req.session.userId = user._id;
        req.session.role = user.role;
        
        if (user.role === 'student') {
            res.redirect('/student-dashboard');
        } else {
            res.redirect('/admin-dashboard');
        }
    } catch (err) {
        res.status(500).send('Server error');
    }
});
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

module.exports = router;