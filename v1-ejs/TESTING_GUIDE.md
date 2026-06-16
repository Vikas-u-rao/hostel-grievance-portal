# 🧪 Testing Guide - Hostel Grievance Portal

## 🚀 Quick Start

### 1. Start the Application
```bash
cd C:\Users\vikas\Downloads\my_projects\grievance-portal
node app.js
```

Server runs at: **http://localhost:3000**

---

## ✅ Feature Testing Checklist

### 🔐 Test 1: User Registration
- [ ] Go to http://localhost:3000
- [ ] Click **"Register here"** link
- [ ] Fill registration form:
  - Username: TestStudent
  - Email: test@hostel.com
  - Student ID: STU_102
  - Password: test123
  - Confirm Password: test123
- [ ] Click **"Register"**
- [ ] **Expected**: Redirect to login with success message
- [ ] Try registering with same username → Should show error

### 🔑 Test 2: Login System
- [ ] Login as **Fathu / password** (Student)
- [ ] **Expected**: Redirect to Student Dashboard
- [ ] Logout
- [ ] Login as **Sudeep / password** (Admin)
- [ ] **Expected**: Redirect to Admin Dashboard
- [ ] Try wrong password → Should show error message

### 🔒 Test 3: Password Reset
- [ ] Go to login page
- [ ] Click **"Forgot Password?"**
- [ ] Enter email: **fathu@hostel.com**
- [ ] Click **"Send Reset Link"**
- [ ] **Expected**: See reset link (Demo mode shows link directly)
- [ ] Copy the reset link from success message
- [ ] Paste link in browser
- [ ] Enter new password: **newpass123**
- [ ] Confirm password: **newpass123**
- [ ] Click **"Reset Password"**
- [ ] **Expected**: Redirect to login with success message
- [ ] Login with **Fathu / newpass123**
- [ ] **Expected**: Should login successfully

### 📝 Test 4: Submit Complaint (Student)
- [ ] Login as **Fathu**
- [ ] Fill complaint form:
  - Room Number: **101**
  - Category: **Electrical**
  - Description: "Ceiling fan not working, making noise"
  - Upload image (optional)
- [ ] Click **"Submit Complaint"**
- [ ] **Expected**: Success message + complaint appears in table
- [ ] Verify statistics update (Total count increases)

### 📸 Test 5: Image Upload
- [ ] Submit complaint with image (JPG/PNG < 5MB)
- [ ] **Expected**: Thumbnail shows in table
- [ ] Click thumbnail → Opens full-size in new tab
- [ ] Try uploading >5MB file → Should show error
- [ ] Try uploading .txt file → Should show error

### 👁️ Test 6: View Complaint Details
- [ ] Click **"👁️ View"** button on any complaint
- [ ] **Expected**: Opens complaint detail page with:
  - All complaint information
  - Image (if uploaded)
  - Empty comment section (if no comments yet)
  - Comment form at bottom

### 💬 Test 7: Add Comments (Student)
- [ ] On complaint detail page, scroll to comment form
- [ ] Type message: "This is urgent, please help!"
- [ ] Click **"📤 Post Comment"**
- [ ] **Expected**: Comment appears with:
  - Your username
  - Blue "Student" badge
  - Timestamp
  - Your message

### 🔍 Test 8: Search & Filter (Student)
- [ ] Go back to dashboard
- [ ] Submit 2-3 more complaints with different categories
- [ ] Use **search box**: Type "101" → Should filter by room
- [ ] Use **status filter**: Select "Pending" → Shows only pending
- [ ] Use **category filter**: Select "Electrical" → Shows only electrical
- [ ] Click **"Reset"** → Shows all complaints

### 🗑️ Test 9: Delete Own Complaint (Student)
- [ ] Click **"🗑️ Delete"** on one complaint
- [ ] **Expected**: Confirmation popup
- [ ] Click **OK**
- [ ] **Expected**: Complaint removed + success message
- [ ] Statistics update (Total count decreases)

### 👨‍💼 Test 10: Admin Dashboard
- [ ] Logout
- [ ] Login as **Sudeep / password**
- [ ] **Expected**: See ALL complaints from ALL students
- [ ] Verify statistics show system-wide counts

### 🔄 Test 11: Update Status (Admin)
- [ ] Find a "Pending" complaint
- [ ] Click status dropdown
- [ ] Select **"In Progress"**
- [ ] **Expected**: Page reloads, status badge changes to blue
- [ ] Change to **"Resolved"**
- [ ] **Expected**: Badge changes to green
- [ ] Verify statistics update accordingly

### 💬 Test 12: Admin Comments
- [ ] Click **"👁️ View"** on any complaint
- [ ] Add admin comment: "We will send maintenance staff today"
- [ ] Click **"📤 Post Comment"**
- [ ] **Expected**: Comment appears with:
  - Username "Sudeep"
  - Red "Admin" badge
  - Timestamp

### 🔎 Test 13: Admin Filters (3-Way)
- [ ] Go to admin dashboard
- [ ] **Search**: Type student ID or room number
- [ ] **Status**: Select "In Progress"
- [ ] **Category**: Select "Electrical"
- [ ] **Expected**: All three filters work together
- [ ] See result count at bottom
- [ ] Click **"Reset"** → Clears all filters

### 🗑️ Test 14: Admin Delete
- [ ] Click **"🗑️ Delete"** on any complaint
- [ ] **Expected**: Confirmation popup
- [ ] Click **OK**
- [ ] **Expected**: Complaint removed from ALL views
- [ ] Student won't see it anymore either

### 🔐 Test 15: Authorization Checks
- [ ] As student, try to edit URL to `/admin-dashboard`
- [ ] **Expected**: Redirect to login
- [ ] As student, try viewing another student's complaint directly
- [ ] **Expected**: Error or redirect
- [ ] As student, try deleting another student's complaint via form manipulation
- [ ] **Expected**: Error message

### 📊 Test 16: Statistics Accuracy
- [ ] Login as student, submit 3 complaints
- [ ] Verify **Total = 3**, **Pending = 3**
- [ ] Login as admin, change 1 to "In Progress"
- [ ] Student dashboard should show: **Pending = 2**, **In Progress = 1**
- [ ] Admin changes 1 to "Resolved"
- [ ] Both dashboards update accordingly

---

## ✨ Expected Results Summary

| Test | Expected Outcome | Status |
|------|------------------|--------|
| Registration | New user created, can login | ⬜ |
| Login | Correct dashboard based on role | ⬜ |
| Password Reset | Can reset and login with new password | ⬜ |
| Submit Complaint | Appears in table with correct status | ⬜ |
| Image Upload | Thumbnail shows, full-size clickable | ⬜ |
| View Details | All info + comments visible | ⬜ |
| Add Comments | Comment appears with role badge | ⬜ |
| Search/Filter | Results filter correctly | ⬜ |
| Delete (Student) | Only own complaints deletable | ⬜ |
| Delete (Admin) | Any complaint deletable | ⬜ |
| Update Status | Badge and stats update | ⬜ |
| Statistics | Accurate real-time counts | ⬜ |
| Authorization | Protected routes redirect | ⬜ |

---

## 🐛 Known Behaviors (Not Bugs!)

1. **Password Reset Link Display**: In demo mode, the reset link is shown directly on screen instead of being emailed. In production, this would be sent via email.

2. **Session Expiry**: Sessions expire after 1 hour of inactivity. You'll need to login again.

3. **Image File Names**: Uploaded images get unique filenames (timestamp + random number) to prevent conflicts.

4. **Comments Order**: Comments are shown in chronological order (oldest first).

---

## 🎯 Performance Benchmarks

- First page load: < 1 second
- Image upload (2MB): < 2 seconds
- Comment submission: < 500ms
- Status update: < 500ms
- Search/filter: Instant (client-side)

---

## 📝 Test Data Suggestions

### Sample Complaints
1. **Room 101 - Electrical**: "Ceiling fan making loud noise"
2. **Room 102 - Plumbing**: "Bathroom tap leaking continuously"
3. **Room 103 - WiFi**: "No internet connection for 2 days"
4. **Room 101 - Other**: "Door lock is broken, security issue"

### Sample Comments (Student)
- "This is urgent, please help!"
- "Still not fixed, when will someone come?"
- "Thank you, issue resolved!"

### Sample Comments (Admin)
- "Maintenance staff assigned, will visit today"
- "Electrician scheduled for tomorrow morning"
- "Issue has been resolved, please confirm"

---

## 🚀 Ready for Demo!

After completing these tests, your project is **100% production-ready** with:
- ✅ User registration & authentication
- ✅ Password reset functionality
- ✅ Complete CRUD operations
- ✅ Image uploads
- ✅ Communication system (comments)
- ✅ Real-time statistics
- ✅ Advanced filtering
- ✅ Role-based authorization

Perfect for your presentation! 🎉
