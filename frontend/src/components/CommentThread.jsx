import { useState } from 'react';
import api from '../services/api';

export default function CommentThread({ complaintId, comments: initial, onCommentAdded }) {
    const [text, setText] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const charCount = text.length;
    const charColor = charCount < 3 ? 'text-red-500' : charCount > 450 ? 'text-orange-500' : 'text-green-600';

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (text.trim().length < 3) return setError('Comment must be at least 3 characters.');
        setError('');
        setLoading(true);
        try {
            const res = await api.post(`/complaints/${complaintId}/comments`, { comment: text.trim() });
            onCommentAdded(res.data.comment);
            setText('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to post comment.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            {initial.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">No comments yet. Start the conversation.</p>
            ) : (
                <div className="space-y-3">
                    {initial.map((c) => (
                        <div key={c._id} className={`flex gap-3 ${c.role === 'Admin' ? 'flex-row-reverse' : ''}`}>
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${c.role === 'Admin' ? 'bg-red-500' : 'bg-blue-500'}`}>
                                {c.role === 'Admin' ? 'A' : 'S'}
                            </div>
                            <div className={`max-w-[80%] ${c.role === 'Admin' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                    <span className="font-medium text-gray-700 dark:text-gray-200">{c.username}</span>
                                    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                                        c.role === 'Admin'
                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                    }`}>{c.role}</span>
                                    <span>{new Date(c.createdAt).toLocaleString()}</span>
                                </div>
                                <div className={`rounded-2xl px-4 py-2 text-sm ${
                                    c.role === 'Admin'
                                        ? 'bg-red-50 border border-red-100 dark:bg-red-950/50 dark:border-red-900 dark:text-red-100'
                                        : 'bg-gray-100 dark:bg-gray-700 dark:text-gray-200'
                                }`}>
                                    {c.comment}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Reply form */}
            <form onSubmit={handleSubmit} className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                {error && <p className="text-red-600 text-sm">{error}</p>}
                <div>
                    <label className="label">
                        Add a comment
                        <span className={`ml-2 text-xs font-normal ${charColor}`}>{charCount}/500</span>
                    </label>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={3}
                        maxLength={500}
                        placeholder="Type your message..."
                        className="input resize-none"
                    />
                </div>
                <button type="submit" disabled={loading} className="btn-primary">
                    {loading ? 'Posting...' : 'Post Comment'}
                </button>
            </form>
        </div>
    );
}
