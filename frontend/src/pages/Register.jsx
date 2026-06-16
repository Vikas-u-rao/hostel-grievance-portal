import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: '', email: '', student_id: '', password: '', confirm_password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const usernamePattern = /^[A-Za-z0-9_]+$/;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const studentIdPattern = /^[A-Za-z0-9_-]+$/;

        if (!usernamePattern.test(form.username) || form.username.length < 3 || form.username.length > 20) {
            return setError('Username must be 3-20 characters (letters, numbers, underscore).');
        }
        if (!emailPattern.test(form.email)) {
            return setError('Please enter a valid email address.');
        }
        if (!studentIdPattern.test(form.student_id) || form.student_id.length < 3 || form.student_id.length > 15) {
            return setError('Student ID must be 3-15 characters (letters, numbers, _ and -).');
        }
        if (form.password.length < 6) {
            return setError('Password must be at least 6 characters.');
        }
        if (form.password !== form.confirm_password) {
            return setError('Passwords do not match.');
        }

        setLoading(true);
        try {
            await register({ username: form.username, email: form.email, student_id: form.student_id, password: form.password });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <span className="text-5xl">🏨</span>
                    <h1 className="mt-3 text-2xl font-bold text-gray-900">Create Account</h1>
                    <p className="text-sm text-gray-500 mt-1">Student registration</p>
                </div>

                <div className="card">
                    {error && (
                        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="label">Username</label>
                            <input name="username" value={form.username} onChange={handleChange} required className="input" placeholder="3-20 characters, letters/numbers/underscore" />
                        </div>
                        <div>
                            <label className="label">Email</label>
                            <input name="email" type="email" value={form.email} onChange={handleChange} required className="input" placeholder="your@email.com" />
                        </div>
                        <div>
                            <label className="label">Student ID</label>
                            <input name="student_id" value={form.student_id} onChange={handleChange} required className="input" placeholder="e.g., STU2024001" />
                        </div>
                        <div>
                            <label className="label">Password</label>
                            <input name="password" type="password" value={form.password} onChange={handleChange} required className="input" placeholder="At least 6 characters" />
                        </div>
                        <div>
                            <label className="label">Confirm Password</label>
                            <input name="confirm_password" type="password" value={form.confirm_password} onChange={handleChange} required className="input" placeholder="Repeat your password" />
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                            {loading ? 'Creating account...' : 'Register'}
                        </button>
                    </form>

                    <p className="mt-4 text-center text-sm text-gray-500">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
