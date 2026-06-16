require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hostel_grievance';

const users = [
    {
        username: 'admin',
        email: 'admin@hostel.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        username: 'student',
        email: 'student@hostel.com',
        password: 'student123',
        role: 'student',
        student_id: 'STU2024001'
    }
];

async function seed() {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected');

    for (const userData of users) {
        const exists = await User.findOne({ username: userData.username });
        if (exists) {
            console.log(`User "${userData.username}" already exists - skipping`);
            continue;
        }
        await User.create(userData);
        console.log(`Created user: ${userData.username} (${userData.role})`);
    }

    console.log('Seeding complete');
    process.exit(0);
}

seed().catch(err => {
    console.error(err);
    process.exit(1);
});
