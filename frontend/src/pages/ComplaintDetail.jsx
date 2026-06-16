import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import CommentThread from '../components/CommentThread';
import StarRating from '../components/StarRating';

export default function ComplaintDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [complaint, setComplaint] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [ratingLoading, setRatingLoading] = useState(false);

    const backPath = user?.role === 'admin' ? '/admin' : '/dashboard';

    useEffect(() => {
        api.get(`/complaints/${id}`)
            .then(res => {
                setComplaint(res.data.complaint);
                setComments(res.data.comments);
            })
            .catch(err => {
                setError(err.response?.data?.message || 'Complaint not found.');
            })
            .finally(() => setLoading(false));
    }, [id]);

    const handleCommentAdded = (comment) => {
        setComments(prev => [...prev, comment]);
    };

    const handleRatingSubmit = async (stars) => {
        setRatingLoading(true);
        try {
            const res = await api.patch(`/complaints/${id}/rating`, { rating: stars });
            setComplaint(res.data.complaint);
        } catch (err) {
            console.error('Rating submit failed:', err.response?.data?.message || err.message);
        } finally {
            setRatingLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <Navbar />
            <div className="flex items-center justify-center py-20 text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <Navbar />
            <div className="max-w-3xl mx-auto px-4 py-8">
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
                <button onClick={() => navigate(backPath)} className="mt-4 btn-secondary">Back to Dashboard</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <Navbar />
            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <button onClick={() => navigate(backPath)} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                    &larr; Back to Dashboard
                </button>

                {/* Complaint details */}
                <div className="card space-y-4">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Complaint #{complaint._id.toString().slice(-6).toUpperCase()}</h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                Submitted {new Date(complaint.createdAt).toLocaleString()}
                            </p>
                        </div>
                        <StatusBadge status={complaint.status} />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 font-medium">Student ID</p>
                            <p className="font-semibold text-gray-900 dark:text-gray-100 mt-0.5">{complaint.student_id}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 font-medium">Room</p>
                            <p className="font-semibold text-gray-900 dark:text-gray-100 mt-0.5">{complaint.room_number}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 font-medium">Category</p>
                            <p className="font-semibold text-gray-900 dark:text-gray-100 mt-0.5">{complaint.category}</p>
                        </div>
                    </div>

                    <div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Description</p>
                        <p className="mt-1 text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{complaint.description}</p>
                    </div>

                    {complaint.image && (
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">Attached Image</p>
                            <img
                                src={complaint.image}
                                alt="Complaint evidence"
                                className="max-w-full rounded-xl border border-gray-200 dark:border-gray-700 max-h-80 object-contain"
                            />
                        </div>
                    )}
                </div>

                {/* Star rating — only for resolved complaints, student role, not yet rated */}
                {complaint.status === 'Resolved' && user?.role === 'student' && (
                    <div className="card">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">Rate Resolution</h3>
                        {complaint.rating ? (
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                You rated this complaint <span className="font-semibold text-yellow-500">{complaint.rating} / 5</span> stars.
                            </p>
                        ) : (
                            <StarRating onSubmit={handleRatingSubmit} loading={ratingLoading} />
                        )}
                    </div>
                )}

                {/* Comment thread */}
                <div className="card">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
                        Comments ({comments.length})
                    </h3>
                    <CommentThread
                        complaintId={id}
                        comments={comments}
                        onCommentAdded={handleCommentAdded}
                    />
                </div>
            </main>
        </div>
    );
}
