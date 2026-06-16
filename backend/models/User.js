const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username:   { type: String, required: true, unique: true, trim: true },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:   { type: String, required: true, select: false },
    role:       { type: String, enum: ['student', 'admin'], required: true },
    student_id: { type: String, required: function () { return this.role === 'student'; }, trim: true },
    resetToken:       { type: String, default: null },
    resetTokenExpiry: { type: Date,   default: null }
}, { timestamps: true });

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Never return password in JSON responses
userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    delete obj.resetToken;
    delete obj.resetTokenExpiry;
    return obj;
};

module.exports = mongoose.model('User', userSchema);
