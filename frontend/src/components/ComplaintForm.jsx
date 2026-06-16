import { useState } from 'react';
import api from '../services/api';

export default function ComplaintForm({ onComplaintAdded }) {
    const [form, setForm] = useState({ room_number: '', category: '', description: '', priority: 'Medium' });
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [charCount, setCharCount] = useState(0);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (e.target.name === 'description') setCharCount(e.target.value.length);
    };

    const charColor = charCount < 10 ? 'text-red-500' : charCount > 450 ? 'text-orange-500' : 'text-green-600';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const roomPattern = /^[A-Za-z0-9-]+$/;
        if (!roomPattern.test(form.room_number.trim()) || form.room_number.trim().length < 2) {
            return setError('Invalid room number. Use letters, numbers, hyphens (e.g., A-201).');
        }
        if (form.description.trim().length < 10) {
            return setError('Description must be at least 10 characters.');
        }

        setLoading(true);
        try {
            const data = new FormData();
            data.append('room_number', form.room_number.trim());
            data.append('category', form.category);
            data.append('description', form.description.trim());
            data.append('priority', form.priority);
            if (image) data.append('image', image);

            const res = await api.post('/complaints', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            onComplaintAdded(res.data.complaint);
            setForm({ room_number: '', category: '', description: '', priority: 'Medium' });
            setImage(null);
            setImagePreview(null);
            setCharCount(0);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit complaint.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="label">Room Number</label>
                    <input
                        name="room_number"
                        value={form.room_number}
                        onChange={handleChange}
                        pattern="[A-Za-z0-9-]+"
                        minLength={2}
                        maxLength={10}
                        placeholder="e.g., A-201"
                        required
                        className="input"
                    />
                </div>
                <div>
                    <label className="label">Category</label>
                    <select name="category" value={form.category} onChange={handleChange} required className="input bg-white dark:bg-gray-700">
                        <option value="">Select category</option>
                        {['Electrical', 'Plumbing', 'WiFi', 'Other'].map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="label">Priority</label>
                <select name="priority" value={form.priority} onChange={handleChange} className="input bg-white dark:bg-gray-700 sm:max-w-[180px]">
                    {['Low', 'Medium', 'High', 'Urgent'].map(p => (
                        <option key={p} value={p}>{p}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="label">
                    Description
                    <span className={`ml-2 text-xs font-normal ${charColor}`}>{charCount}/500</span>
                </label>
                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    minLength={10}
                    maxLength={500}
                    placeholder="Describe the issue in detail..."
                    required
                    className="input resize-none"
                />
            </div>

            <div>
                <label className="label">Attach Image (optional)</label>
                <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif"
                    className="text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                    onChange={(e) => {
                        const file = e.target.files[0] || null;
                        setImage(file);
                        setImagePreview(file ? URL.createObjectURL(file) : null);
                    }}
                />
                {imagePreview && (
                    <div className="mt-2 relative inline-block">
                        <img src={imagePreview} alt="Preview" className="h-28 rounded-lg border border-gray-200 object-cover" />
                        <button
                            type="button"
                            onClick={() => { setImage(null); setImagePreview(null); }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center leading-none"
                        >
                            x
                        </button>
                    </div>
                )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto">
                {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
        </form>
    );
}
