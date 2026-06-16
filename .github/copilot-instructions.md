# Hostel Grievance Portal - AI Agent Instructions

## Agent Rules

- **No emoji** in any generated code, comments, console.log statements, or responses.
- **Follow all conventions in this file strictly** - every pattern documented here is intentional and must be applied consistently when adding or modifying code.

## Architecture Overview

This is a **monolithic MVC application** (Node.js + Express + MongoDB) with session-based authentication. All routes are defined in `app.js` (646 lines) - there is NO separate `routes/` folder architecture despite the directory existing. The `routes/auth.js` file is unused.

**Core Stack:**
- Backend: Express 5.2.1, Mongoose 9.1.5, bcryptjs 3.0.3
- File Uploads: Multer 2.0.2 (stores in `public/uploads/`)
- Templates: EJS 4.0.1
- Frontend: Bootstrap 5 + Vanilla JS

**3-Model Data Layer:**
1. `User.js` - Authentication with bcrypt pre-save hook
2. `Complaint.js` - Student complaints with image field
3. `Comment.js` - Communication thread (references Complaint via ObjectId)

## Critical Development Workflows

### Initial Setup & Seeding
```powershell
npm install
node seed.js  # Creates default users (admin/admin123, student/student123)
node app.js   # Runs on localhost:3000
```

**Important:** The seed script checks for existing users before creating - safe to run multiple times.

### Testing Workflow
Follow `TESTING_GUIDE.md` (237 lines) for complete feature testing. Key test accounts are in `seed.js`.

## Project-Specific Conventions

### Dual-Layer Validation Pattern
**All user inputs MUST have both frontend and backend validation:**

**Frontend (EJS views):**
```html
<!-- HTML5 attributes + pattern validation -->
<input pattern="[A-Za-z0-9-]+" minlength="2" maxlength="10" required>

<!-- JavaScript pre-submit validation -->
<script>
function validateComplaintForm() {
    const roomPattern = /^[A-Za-z0-9-]+$/;
    if (!roomPattern.test(roomNumber)) {
        alert('Please type room number correctly! Use only letters, numbers, and hyphens (e.g., A-201, 101, B-305)');
        return false;
    }
}
</script>
```

**Backend (app.js routes):**
```javascript
// Always validate with regex patterns and length checks
const roomPattern = /^[A-Za-z0-9-]+$/;
if (!roomPattern.test(room_number.trim())) {
    req.session.error = 'Detailed error message with examples';
    return res.redirect(...);
}
```

**Validation Standards:**
- Room numbers: `/^[A-Za-z0-9-]+$/`, 2-10 chars
- Usernames: `/^[A-Za-z0-9_]+$/`, 3-20 chars
- Student IDs: `/^[A-Za-z0-9_-]+$/`, 3-15 chars
- Descriptions: 10-500 chars
- Comments: 3-500 chars
- Email: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`

### Session-Based Authentication Pattern
```javascript
// ALL protected routes follow this pattern:
app.get('/student-dashboard', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') {
        return res.redirect('/');
    }
    // ... route logic
});
```

**Session Structure:**
```javascript
req.session.user = {
    username: 'student',
    role: 'student',  // or 'admin'
    student_id: 'STU2024001'  // only for students
};
```

Sessions expire after 1 hour (`maxAge: 3600000`).

### Bcrypt Password Handling
**NEVER manually hash passwords** - the User model has a pre-save hook:

```javascript
// models/User.js
userSchema.pre('save', async function() {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
});
```

**Login comparison:**
```javascript
const isMatch = await user.comparePassword(password);  // Use model method
```

### Multer File Upload Pattern
**Configuration in app.js lines 13-39:**
- Storage: `public/uploads/` with unique timestamp-based filenames
- Validation: Only image types (jpeg, jpg, png, gif), max 5MB
- Usage: `upload.single('image')` middleware on POST routes

**Access uploaded file:**
```javascript
app.post('/submit-complaint', upload.single('image'), async (req, res) => {
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
});
```

### Error Handling Convention
**Use session flash messages, NOT res.render with errors:**

```javascript
// CORRECT:
req.session.error = 'Error message';
return res.redirect('/student-dashboard');

// WRONG:
return res.render('student-dashboard', { error: 'Error message' });
```

**Clear messages after display:**
```javascript
res.render('login', { error: req.session.error || null });
req.session.error = null;  // Always clear after passing to view
```

### Statistics Calculation Pattern
**Always calculate stats in-memory from fetched data:**

```javascript
const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length
};
```

Do NOT use separate database aggregation queries.

## Key Files & Their Responsibilities

| File | Lines | Purpose |
|------|-------|---------|
| `app.js` | 646 | **All routes** (17 endpoints), middleware, Multer config |
| `models/User.js` | 51 | User schema with bcrypt pre-save hook + comparePassword method |
| `models/Complaint.js` | 32 | Complaint schema with enum validation |
| `models/Comment.js` | 25 | Comment schema with Complaint reference |
| `seed.js` | ~60 | Database seeding (checks existence before creating) |
| `views/student-dashboard.ejs` | 270 | Student portal with real-time character counter |
| `views/admin-dashboard.ejs` | ~300 | Admin portal with 3-way filter |
| `views/complaint-detail.ejs` | ~200 | Single complaint view with comment thread |

## Common Gotchas

1. **Route Organization:** Despite `routes/` folder existing, routes are NOT modularized - everything is in `app.js`
2. **MongoDB ObjectId:** Comment model uses `mongoose.Schema.Types.ObjectId` for references
3. **Static Files:** Images in `public/uploads/` are served via `express.static('public')`
4. **Category Enum:** Only 4 valid categories: `['Electrical', 'Plumbing', 'WiFi', 'Other']`
5. **Status Enum:** Only 3 valid statuses: `['Pending', 'In Progress', 'Resolved']`
6. **Role Authorization:** Students can only delete their own complaints; admins can delete any
7. **Character Counters:** Student dashboard uses real-time color-coded counters (red <10, green 10-450, orange >450)

## Adding New Features

### When Adding a Route:
1. Add to `app.js` (keep with existing routes)
2. Add session auth check for protected routes
3. Implement dual-layer validation
4. Use session flash messages for errors/success
5. Follow redirect pattern (POST → redirect → GET)

### When Adding a Model Field:
1. Update schema in `models/`
2. Add validation in corresponding POST route
3. Update both dashboard EJS views
4. Update seed.js if needed for test data

### When Adding Validation:
1. Add HTML5 attributes (`pattern`, `minlength`, `maxlength`)
2. Add JavaScript validation function with `alert()` messages
3. Add backend regex validation with detailed error messages
4. Include examples in error messages (e.g., "Use format: A-201")

## MongoDB Database

**Connection:** `mongodb://localhost:27017/hostel_grievance`

**Collections:**
- `users` - Authentication & user profiles
- `complaints` - Student-submitted grievances
- `comments` - Communication thread per complaint

**Relationship:** Comments → Complaints (via `complaint_id` ObjectId reference)
