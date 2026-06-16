const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const Complaint = require('./models/Complaint');
const User = require('./models/User');
const Comment = require('./models/Comment');

const app = express();

// LEARNING: Multer Configuration for File Uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/') // Store in public/uploads folder
    },
    filename: function (req, file, cb) {
        // Create unique filename: timestamp-randomnumber-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter - only allow images
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: fileFilter
});

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/hostel_grievance')
    .then(() => console.log(' MongoDB Connected'))
    .catch(err => console.log(' MongoDB Error:', err));

// Middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

app.use(session({
    secret: 'hostel-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 } // 1 hour
}));

// Routes
app.get('/', (req, res) => {
    // If already logged in, redirect to appropriate dashboard
    if (req.session.user) {
        if (req.session.user.role === 'student') {
            return res.redirect('/student-dashboard');
        } else if (req.session.user.role === 'admin') {
            return res.redirect('/admin-dashboard');
        }
    }
    
    res.render('login', { 
        error: req.session.error || null,
        success: req.session.success || null
    });
    req.session.error = null;
    req.session.success = null;
});

app.get('/student-dashboard', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') {
        return res.redirect('/');
    }
    
    // Fetch complaints for this student
    const complaints = await Complaint.find({ student_id: req.session.user.student_id });
    
    // LEARNING: Calculate statistics from complaints
    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'Pending').length,
        inProgress: complaints.filter(c => c.status === 'In Progress').length,
        resolved: complaints.filter(c => c.status === 'Resolved').length
    };
    
    res.render('student-dashboard', {
        user: req.session.user,
        complaints: complaints,
        stats: stats,
        error: req.session.error || null,
        success: req.session.success || null
    });
    
    // Clear messages after displaying
    req.session.error = null;
    req.session.success = null;
});

app.get('/admin-dashboard', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.redirect('/');
    }
    
    // Fetch all complaints
    const complaints = await Complaint.find({}).sort({ createdAt: -1 });
    
    // LEARNING: Calculate statistics for admin view
    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'Pending').length,
        inProgress: complaints.filter(c => c.status === 'In Progress').length,
        resolved: complaints.filter(c => c.status === 'Resolved').length
    };
    
    res.render('admin-dashboard', {
        user: req.session.user,
        complaints: complaints,
        stats: stats,
        error: req.session.error || null,
        success: req.session.success || null
    });
    
    // Clear messages
    req.session.error = null;
    req.session.success = null;
});

// Login POST Route
app.post('/login', async (req, res) => {
    const { username, password, role } = req.body;
    
    // Validation
    if (!username || !password || !role) {
        req.session.error = 'All fields are required!';
        return res.redirect('/');
    }
    
    try {
        // Find user in database
        const user = await User.findOne({ username: username, role: role });
        
        if (!user) {
            req.session.error = 'Invalid username, password, or role!';
            return res.redirect('/');
        }
        
        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            req.session.error = 'Invalid username, password, or role!';
            return res.redirect('/');
        }
        
        // Store user in session
        req.session.user = {
            username: user.username,
            role: user.role,
            student_id: user.student_id,
            email: user.email
        };
        
        // Redirect based on role
        if (role === 'student') {
            return res.redirect('/student-dashboard');
        } else {
            return res.redirect('/admin-dashboard');
        }
        
    } catch (err) {
        req.session.error = 'Login error: ' + err.message;
        res.redirect('/');
    }
});

// Submit Complaint Route - LEARNING: Added image upload with multer
app.post('/submit-complaint', upload.single('image'), async (req, res) => {
    const { room_number, category, description } = req.body;
    
    // Validation - Room Number
    if (!room_number || room_number.trim() === '') {
        req.session.error = 'Room number is required! Please enter your room number.';
        return res.redirect('/student-dashboard');
    }
    
    // Validate room number format (alphanumeric, hyphens allowed, 2-10 characters)
    const roomPattern = /^[A-Za-z0-9-]+$/;
    if (!roomPattern.test(room_number.trim())) {
        req.session.error = 'Please type room number correctly! Use only letters, numbers, and hyphens (e.g., A-201, 101, B-305).';
        return res.redirect('/student-dashboard');
    }
    
    if (room_number.trim().length < 2 || room_number.trim().length > 10) {
        req.session.error = 'Room number must be between 2 and 10 characters. Please type correctly.';
        return res.redirect('/student-dashboard');
    }
    
    // Validation - Category
    if (!category) {
        req.session.error = 'Please select a category!';
        return res.redirect('/student-dashboard');
    }
    
    const validCategories = ['Electrical', 'Plumbing', 'WiFi', 'Other'];
    if (!validCategories.includes(category)) {
        req.session.error = 'Invalid category selected! Please choose from the dropdown.';
        return res.redirect('/student-dashboard');
    }
    
    // Validation - Description
    if (!description || description.trim() === '') {
        req.session.error = 'Description cannot be empty! Please describe the issue.';
        return res.redirect('/student-dashboard');
    }
    
    if (description.trim().length < 10) {
        req.session.error = 'Description is too short! Please provide at least 10 characters describing the issue.';
        return res.redirect('/student-dashboard');
    }
    
    if (description.trim().length > 500) {
        req.session.error = 'Description is too long! Please keep it under 500 characters.';
        return res.redirect('/student-dashboard');
    }
    
    try {
        // LEARNING: req.file contains uploaded image info (if any)
        const newComplaint = new Complaint({
            student_id: req.session.user.student_id,
            room_number: room_number,
            category: category,
            description: description,
            image: req.file ? '/uploads/' + req.file.filename : null
        });
        
        await newComplaint.save();
        req.session.success = 'Complaint submitted successfully!';
        res.redirect('/student-dashboard');
    } catch (err) {
        req.session.error = 'Error saving complaint: ' + err.message;
        res.redirect('/student-dashboard');
    }
});

// Update Status Route  
app.post('/update-status', async (req, res) => {
    const { complaint_id, status } = req.body;
    
    try {
        const updated = await Complaint.findByIdAndUpdate(complaint_id, { status: status });
        
        if (!updated) {
            req.session.error = 'Complaint not found in database.';
        } else {
            req.session.success = 'Status updated successfully!';
        }
    } catch (err) {
        req.session.error = 'Error updating complaint: ' + err.message;
    }
    
    res.redirect('/admin-dashboard');
});

// Delete Complaint Route (Student) - Learning Point: Authorization
app.post('/delete-complaint', async (req, res) => {
    const { complaint_id } = req.body;
    
    // SECURITY CHECK: Make sure user is logged in as student
    if (!req.session.user || req.session.user.role !== 'student') {
        return res.redirect('/');
    }
    
    try {
        // LEARNING: findById first checks if complaint exists
        const complaint = await Complaint.findById(complaint_id);
        
        // Check if complaint exists
        if (!complaint) {
            req.session.error = 'Complaint not found!';
            return res.redirect('/student-dashboard');
        }
        
        // SECURITY: Verify this complaint belongs to THIS student
        if (complaint.student_id !== req.session.user.student_id) {
            req.session.error = 'Unauthorized! You can only delete your own complaints.';
            return res.redirect('/student-dashboard');
        }
        
        // LEARNING: findByIdAndDelete() - MongoDB method to find and delete in one operation
        await Complaint.findByIdAndDelete(complaint_id);
        req.session.success = 'Complaint deleted successfully!';
        
    } catch (err) {
        // ERROR HANDLING: If anything fails (invalid ID, network issue, etc.)
        req.session.error = 'Error deleting complaint: ' + err.message;
    }
    
    res.redirect('/student-dashboard');
});

// Delete Complaint Route (Admin) - Admins can delete ANY complaint
app.post('/admin-delete-complaint', async (req, res) => {
    const { complaint_id } = req.body;
    
    // SECURITY: Only admins can use this route
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.redirect('/');
    }
    
    try {
        await Complaint.findByIdAndDelete(complaint_id);
        req.session.success = 'Complaint deleted successfully!';
    } catch (err) {
        req.session.error = 'Failed to delete: ' + err.message;
    }
    
    res.redirect('/admin-dashboard');
});

// ========== REGISTRATION ROUTES ==========
// Show Registration Page
app.get('/register', (req, res) => {
    res.render('register', { 
        error: req.session.error || null,
        success: req.session.success || null
    });
    req.session.error = null;
    req.session.success = null;
});

// Handle Registration
app.post('/register', async (req, res) => {
    const { username, email, password, confirm_password, student_id } = req.body;
    
    // Validation - Required fields
    if (!username || !email || !password || !confirm_password || !student_id) {
        req.session.error = 'All fields are required! Please fill out all information.';
        return res.redirect('/register');
    }
    
    // Validate username format
    const usernamePattern = /^[A-Za-z0-9_]+$/;
    if (!usernamePattern.test(username.trim())) {
        req.session.error = 'Please type username correctly! Use only letters, numbers, and underscore.';
        return res.redirect('/register');
    }
    
    if (username.trim().length < 3 || username.trim().length > 20) {
        req.session.error = 'Username must be 3-20 characters long!';
        return res.redirect('/register');
    }
    
    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
        req.session.error = 'Please enter a valid email address!';
        return res.redirect('/register');
    }
    
    // Validate student ID format
    const studentIdPattern = /^[A-Za-z0-9_-]+$/;
    if (!studentIdPattern.test(student_id.trim())) {
        req.session.error = 'Please type Student ID correctly! Use only letters, numbers, underscore, and hyphen.';
        return res.redirect('/register');
    }
    
    if (student_id.trim().length < 3 || student_id.trim().length > 15) {
        req.session.error = 'Student ID must be 3-15 characters long!';
        return res.redirect('/register');
    }
    
    // Validate password
    if (password.length < 6) {
        req.session.error = 'Password must be at least 6 characters!';
        return res.redirect('/register');
    }
    
    if (password !== confirm_password) {
        req.session.error = 'Passwords do not match! Please type the same password in both fields.';
        return res.redirect('/register');
    }
    
    try {
        // Check if username or email already exists
        const existingUser = await User.findOne({ $or: [{username}, {email}] });
        if (existingUser) {
            req.session.error = 'Username or email already exists!';
            return res.redirect('/register');
        }
        
        // Create new user
        const newUser = new User({
            username,
            email,
            password,
            role: 'student',
            student_id
        });
        
        await newUser.save();
        req.session.success = 'Registration successful! Please login.';
        res.redirect('/');
        
    } catch (err) {
        req.session.error = 'Registration error: ' + err.message;
        res.redirect('/register');
    }
});

// ========== PASSWORD RESET ROUTES ==========
// Show Forgot Password Page
app.get('/forgot-password', (req, res) => {
    res.render('forgot-password', {
        error: req.session.error || null,
        success: req.session.success || null
    });
    req.session.error = null;
    req.session.success = null;
});

// Handle Forgot Password Request
app.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        req.session.error = 'Email is required!';
        return res.redirect('/forgot-password');
    }
    
    try {
        const user = await User.findOne({ email });
        
        if (!user) {
            // Don't reveal if email exists or not (security)
            req.session.success = 'If email exists, reset link has been sent!';
            return res.redirect('/forgot-password');
        }
        
        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetToken = resetToken;
        user.resetTokenExpiry = Date.now() + 3600000; // 1 hour
        await user.save();
        
        // In production, send email here
        // For demo, show the reset link
        req.session.success = `Reset link (Demo): http://localhost:3000/reset-password/${resetToken}`;
        res.redirect('/forgot-password');
        
    } catch (err) {
        req.session.error = 'Error: ' + err.message;
        res.redirect('/forgot-password');
    }
});

// Show Reset Password Page
app.get('/reset-password/:token', async (req, res) => {
    const { token } = req.params;
    
    try {
        const user = await User.findOne({
            resetToken: token,
            resetTokenExpiry: { $gt: Date.now() }
        });
        
        if (!user) {
            req.session.error = 'Invalid or expired reset token!';
            return res.redirect('/forgot-password');
        }
        
        res.render('reset-password', {
            token,
            error: req.session.error || null
        });
        req.session.error = null;
        
    } catch (err) {
        req.session.error = 'Error: ' + err.message;
        res.redirect('/forgot-password');
    }
});

// Handle Password Reset
app.post('/reset-password/:token', async (req, res) => {
    const { token } = req.params;
    const { password, confirm_password } = req.body;
    
    if (!password || !confirm_password) {
        req.session.error = 'All fields are required!';
        return res.redirect(`/reset-password/${token}`);
    }
    
    if (password !== confirm_password) {
        req.session.error = 'Passwords do not match!';
        return res.redirect(`/reset-password/${token}`);
    }
    
    if (password.length < 6) {
        req.session.error = 'Password must be at least 6 characters!';
        return res.redirect(`/reset-password/${token}`);
    }
    
    try {
        const user = await User.findOne({
            resetToken: token,
            resetTokenExpiry: { $gt: Date.now() }
        });
        
        if (!user) {
            req.session.error = 'Invalid or expired reset token!';
            return res.redirect('/forgot-password');
        }
        
        // Update password
        user.password = password;
        user.resetToken = null;
        user.resetTokenExpiry = null;
        await user.save();
        
        req.session.success = 'Password reset successful! Please login.';
        res.redirect('/');
        
    } catch (err) {
        req.session.error = 'Error: ' + err.message;
        res.redirect(`/reset-password/${token}`);
    }
});

// ========== COMPLAINT DETAIL & COMMENTS ==========
// View Single Complaint with Comments
app.get('/complaint/:id', async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    
    try {
        const complaint = await Complaint.findById(req.params.id);
        
        if (!complaint) {
            req.session.error = 'Complaint not found!';
            return res.redirect(req.session.user.role === 'admin' ? '/admin-dashboard' : '/student-dashboard');
        }
        
        // Authorization: Students can only view their own complaints
        if (req.session.user.role === 'student' && complaint.student_id !== req.session.user.student_id) {
            req.session.error = 'Unauthorized access!';
            return res.redirect('/student-dashboard');
        }
        
        // Fetch comments for this complaint
        const comments = await Comment.find({ complaint_id: req.params.id }).sort({ createdAt: 1 });
        
        res.render('complaint-detail', {
            user: req.session.user,
            complaint,
            comments,
            error: req.session.error || null,
            success: req.session.success || null
        });
        
        req.session.error = null;
        req.session.success = null;
        
    } catch (err) {
        req.session.error = 'Error: ' + err.message;
        res.redirect(req.session.user.role === 'admin' ? '/admin-dashboard' : '/student-dashboard');
    }
});

// Post Comment on Complaint
app.post('/complaint/:id/comment', async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    
    const { comment } = req.body;
    
    // Validate comment
    if (!comment || comment.trim() === '') {
        req.session.error = 'Comment cannot be empty! Please type your message.';
        return res.redirect(`/complaint/${req.params.id}`);
    }
    
    if (comment.trim().length < 3) {
        req.session.error = 'Comment is too short! Please provide at least 3 characters.';
        return res.redirect(`/complaint/${req.params.id}`);
    }
    
    if (comment.trim().length > 500) {
        req.session.error = 'Comment is too long! Please keep it under 500 characters.';
        return res.redirect(`/complaint/${req.params.id}`);
    }
    
    try {
        const complaint = await Complaint.findById(req.params.id);
        
        if (!complaint) {
            req.session.error = 'Complaint not found!';
            return res.redirect(req.session.user.role === 'admin' ? '/admin-dashboard' : '/student-dashboard');
        }
        
        // Authorization check for students
        if (req.session.user.role === 'student' && complaint.student_id !== req.session.user.student_id) {
            req.session.error = 'Unauthorized access!';
            return res.redirect('/student-dashboard');
        }
        
        // Create new comment
        const newComment = new Comment({
            complaint_id: req.params.id,
            username: req.session.user.username,
            role: req.session.user.role === 'admin' ? 'Admin' : 'Student',
            comment: comment
        });
        
        await newComment.save();
        req.session.success = 'Comment added successfully!';
        res.redirect(`/complaint/${req.params.id}`);
        
    } catch (err) {
        req.session.error = 'Error adding comment: ' + err.message;
        res.redirect(`/complaint/${req.params.id}`);
    }
});

// Logout Route
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});