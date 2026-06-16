// Seed script to create initial admin and student users
const mongoose = require('mongoose');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hostel_grievance')
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.log('❌ MongoDB Error:', err));

async function seedUsers() {
    try {
        // Clear existing users (optional - comment out if you want to keep existing users)
        // await User.deleteMany({});
        // console.log('Cleared existing users');
        
        // Check if admin already exists
        const existingAdmin = await User.findOne({ username: 'admin' });
        if (!existingAdmin) {
            // Create Admin User
            const admin = new User({
                username: 'admin',
                email: 'admin@hostel.com',
                password: 'admin123', // Will be hashed automatically
                role: 'admin'
            });
            await admin.save();
            console.log('✅ Admin user created: admin/admin123');
        } else {
            console.log('ℹ️  Admin user already exists');
        }
        
        // Check if student already exists
        const existingStudent = await User.findOne({ username: 'student' });
        if (!existingStudent) {
            // Create Student User
            const student = new User({
                username: 'student',
                email: 'student@hostel.com',
                password: 'student123', // Will be hashed automatically
                role: 'student',
                student_id: 'STU2024001'
            });
            await student.save();
            console.log('✅ Student user created: student/student123 (STU2024001)');
        } else {
            console.log('ℹ️  Student user already exists');
        }
        
        console.log('\n🎉 Seed completed successfully!');
        console.log('\nYou can now login with:');
        console.log('Admin: admin / admin123');
        console.log('Student: student / student123');
        
        process.exit(0);
        
    } catch (err) {
        console.error('❌ Error seeding database:', err);
        process.exit(1);
    }
}

// Run the seed function
seedUsers();
