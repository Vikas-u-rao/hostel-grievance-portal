import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            const res = await api.post('/auth/forgot-password', { email });
            setMessage(res.data.message + (res.data.resetUrl ? ` Dev link: ${res.data.resetUrl}` : ''));
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <span className="text-5xl">🔑</span>
                    <h1 className="mt-3 text-2xl font-bold text-gray-900">Forgot Password</h1>
                    <p className="text-sm text-gray-500 mt-1">Enter your email to receive a reset link</p>
                </div>

                <div className="card">
                    {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
                    {message && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm break-all">{message}</div>}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="label">Email</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input" placeholder="your@email.com" />
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full">
                            {loading ? 'Sending...' : 'Send Reset Link'}
                        </button>
                    </form>

                    <p className="mt-4 text-center text-sm text-gray-500">
                        <Link to="/login" className="text-primary-600 hover:underline">Back to login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
