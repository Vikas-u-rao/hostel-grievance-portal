import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: '', password: '', role: 'student' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Already logged in — use Navigate component, not imperative navigate during render
    if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const loggedIn = await login(form.username, form.password, form.role);
            navigate(loggedIn.role === 'admin' ? '/admin' : '/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">Hostel Grievance Portal</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Sign in to your account</p>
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
                            <input
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                                autoFocus
                                className="input"
                                placeholder="Enter your username"
                            />
                        </div>
                        <div>
                            <label className="label">Password</label>
                            <input
                                type="password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required
                                className="input"
                                placeholder="Enter your password"
                            />
                        </div>
                        <div>
                            <label className="label">Login as</label>
                            <div className="flex gap-4">
                                {['student', 'admin'].map(r => (
                                    <label key={r} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            value={r}
                                            checked={form.role === r}
                                            onChange={() => setForm({ ...form, role: r })}
                                            className="text-primary-600"
                                        />
                                        <span className="text-sm capitalize">{r}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="mt-4 flex flex-col items-center gap-2 text-sm">
                        <Link to="/forgot-password" className="text-primary-600 hover:underline">
                            Forgot password?
                        </Link>
                        <span className="text-gray-500">
                            No account?{' '}
                            <Link to="/register" className="text-primary-600 hover:underline">
                                Register here
                            </Link>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
